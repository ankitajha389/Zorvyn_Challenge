const Record = require("../models/Record");
const { success, error } = require("../utils/response");
const asyncHandler = require("../utils/asyncHandler");

exports.createRecord = asyncHandler(async (req, res) => {
    const record = await Record.create({ ...req.body, createdBy: req.user.id });
    success(res, record, 201);
});

exports.getRecords = asyncHandler(async (req, res) => {
    const { type, category, from, to, page = 1, limit = 20 } = req.query;

    const filter = {};
    if (type) filter.type = type;
    if (category) filter.category = { $regex: new RegExp(`^${category}$`, "i") };
    if (from || to) {
        filter.date = {};
        if (from) filter.date.$gte = new Date(from);
        if (to) filter.date.$lte = new Date(to);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [records, total] = await Promise.all([
        Record.find(filter).sort({ date: -1 }).skip(skip).limit(Number(limit)).populate("createdBy", "name email"),
        Record.countDocuments(filter)
    ]);

    success(res, {
        records,
        pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) }
    });
});

exports.getRecord = asyncHandler(async (req, res) => {
    const record = await Record.findById(req.params.id).populate("createdBy", "name email");
    if (!record) return error(res, "Record not found", 404);
    success(res, record);
});

exports.updateRecord = asyncHandler(async (req, res) => {
    const record = await Record.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });
    if (!record) return error(res, "Record not found", 404);
    success(res, record);
});

exports.deleteRecord = asyncHandler(async (req, res) => {
    const record = await Record.findByIdAndDelete(req.params.id);
    if (!record) return error(res, "Record not found", 404);
    success(res, { message: "Record deleted successfully" });
});

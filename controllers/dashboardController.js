const Record = require("../models/Record");
const { success } = require("../utils/response");
const asyncHandler = require("../utils/asyncHandler");

exports.getSummary = asyncHandler(async (req, res) => {
    const { from, to } = req.query;

    const matchStage = {};
    if (from || to) {
        matchStage.date = {};
        if (from) matchStage.date.$gte = new Date(from);
        if (to) matchStage.date.$lte = new Date(to);
    }

    const pipeline = (extra = []) => [
        ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
        ...extra
    ];

    const [totals, categoryBreakdown] = await Promise.all([
        Record.aggregate(pipeline([
            {
                $group: {
                    _id: "$type",
                    total: { $sum: "$amount" },
                    count: { $sum: 1 }
                }
            }
        ])),
        Record.aggregate(pipeline([
            {
                $group: {
                    _id: { category: "$category", type: "$type" },
                    total: { $sum: "$amount" }
                }
            },
            {
                $group: {
                    _id: "$_id.category",
                    breakdown: { $push: { type: "$_id.type", total: "$total" } }
                }
            }
        ]))
    ]);

    let totalIncome = 0;
    let totalExpense = 0;
    let totalRecords = 0;

    totals.forEach(({ _id, total, count }) => {
        if (_id === "income") { totalIncome = total; totalRecords += count; }
        if (_id === "expense") { totalExpense = total; totalRecords += count; }
    });

    const categoryMap = {};
    categoryBreakdown.forEach(({ _id, breakdown }) => {
        categoryMap[_id] = { income: 0, expense: 0 };
        breakdown.forEach(({ type, total }) => { categoryMap[_id][type] = total; });
    });

    success(res, {
        totalRecords,
        totalIncome,
        totalExpense,
        netBalance: totalIncome - totalExpense,
        ...(from || to ? { dateRange: { from: from || null, to: to || null } } : {}),
        categoryBreakdown: categoryMap
    });
});

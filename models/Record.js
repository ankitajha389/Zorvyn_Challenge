const mongoose = require("mongoose");
const { RECORD_TYPES } = require("../constants/roles");

const recordSchema = new mongoose.Schema(
    {
        amount: {
            type: Number,
            required: [true, "Amount is required"],
            min: [0.01, "Amount must be a positive number"]
        },
        type: {
            type: String,
            enum: {
                values: Object.values(RECORD_TYPES),
                message: `Type must be one of: ${Object.values(RECORD_TYPES).join(", ")}`
            },
            required: [true, "Type is required"]
        },
        category: {
            type: String,
            required: [true, "Category is required"],
            trim: true,
            maxlength: [100, "Category cannot exceed 100 characters"]
        },
        date: {
            type: Date,
            default: Date.now
        },
        note: {
            type: String,
            trim: true,
            maxlength: [500, "Note cannot exceed 500 characters"],
            default: ""
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    { timestamps: true }
);

recordSchema.index({ type: 1 });
recordSchema.index({ category: 1 });
recordSchema.index({ date: -1 });
recordSchema.index({ createdBy: 1 });

module.exports = mongoose.model("Record", recordSchema);

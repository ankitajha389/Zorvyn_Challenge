const Joi = require("joi");
const { ROLES, RECORD_TYPES } = require("../constants/roles");

const registerSchema = Joi.object({
    name: Joi.string().trim().max(100).required(),
    email: Joi.string().email().lowercase().required(),
    password: Joi.string().min(8).required(),
    role: Joi.string().valid(...Object.values(ROLES))
});

const loginSchema = Joi.object({
    email: Joi.string().email().lowercase().required(),
    password: Joi.string().required()
});

const createUserSchema = Joi.object({
    name: Joi.string().trim().max(100).required(),
    email: Joi.string().email().lowercase().required(),
    password: Joi.string().min(8).required(),
    role: Joi.string().valid(...Object.values(ROLES))
});

const updateMeSchema = Joi.object({
    name: Joi.string().trim().max(100),
    email: Joi.string().email().lowercase()
}).min(1);

const changePasswordSchema = Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string().min(8).required()
});

const forgotPasswordSchema = Joi.object({
    email: Joi.string().email().lowercase().required()
});

const resetPasswordSchema = Joi.object({
    password: Joi.string().min(8).required()
});

const recordSchema = Joi.object({
    amount: Joi.number().positive().required(),
    type: Joi.string().valid(...Object.values(RECORD_TYPES)).required(),
    category: Joi.string().trim().max(100).required(),
    date: Joi.date().iso(),
    note: Joi.string().trim().max(500).allow("")
});

const updateRecordSchema = Joi.object({
    amount: Joi.number().positive(),
    type: Joi.string().valid(...Object.values(RECORD_TYPES)),
    category: Joi.string().trim().max(100),
    date: Joi.date().iso(),
    note: Joi.string().trim().max(500).allow("")
}).min(1);

const validate = (schema) => (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) {
        const message = error.details.map((d) => d.message).join(", ");
        return res.status(400).json({ success: false, message });
    }
    next();
};

module.exports = {
    validate,
    registerSchema,
    loginSchema,
    createUserSchema,
    updateMeSchema,
    changePasswordSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
    recordSchema,
    updateRecordSchema
};

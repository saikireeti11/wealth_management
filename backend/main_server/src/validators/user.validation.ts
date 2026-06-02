import Joi from "joi";

const registerSchema = Joi.object({
    first_name:Joi.string().required().min(4).max(20),
    last_name:Joi.string().required().min(4).max(20),
    email:Joi.string().email().required(),
    mbl:Joi.string().pattern(/^[0-9]{10}$/).required(),
    pan:Joi.string().pattern(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/).required(),
    password:Joi.string().min(6).required(),
});

const loginSchema = Joi.object({
    email:Joi.string().email().required(),
    password:Joi.string().required().min(6)
})

export {
    registerSchema,
    loginSchema
}
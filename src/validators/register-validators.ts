import { checkSchema } from "express-validator";
import { Roles } from "../constants/index.ts";

export default checkSchema({
    email: {
        errorMessage: "Email is required!",
        notEmpty: true,
        toLowerCase: true,
        trim: true,
        isEmail: {
            errorMessage: "Email is invalid!",
        },
    },
    firstname: {
        errorMessage: "Firstname is required!",
        notEmpty: true,
        trim: true,
        toLowerCase: true,
    },
    lastname: {
        errorMessage: "Lastname is required!",
        notEmpty: true,
        trim: true,
        toLowerCase: true,
    },
    password: {
        errorMessage: "Password is required!",
        notEmpty: true,
        trim: true,
        isLength: {
            options: { min: 8 },
            errorMessage: "Password must be at least 8 characters long!",
        },
    },

    role: {
        optional: true,
        isIn: {
            options: [Object.values(Roles)],
            errorMessage: "Invalid role!",
        },
    },

    tenantId: {
        optional: true,
        isInt: {
            options: { min: 1 },
            errorMessage: "Tenant ID must be a valid positive number!",
        },
        toInt: true,
    },
});

// export default [body("email").notEmpty().withMessage("Email is required!")];

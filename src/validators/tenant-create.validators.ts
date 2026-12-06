import { checkSchema } from "express-validator";

export default checkSchema({
    name: {
        errorMessage: "Name is required!",
        toLowerCase: true,
        notEmpty: true,
        trim: true,
    },
    address: {
        errorMessage: "Address is required!",
        toLowerCase: true,
        notEmpty: true,
        trim: true,
    },
});

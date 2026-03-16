import { type Request } from "express"
import validator from "validator";

export const validateSignUp = (req: Request) => {
    const { name, emailId, phone, password } = req.body; // Changed 'contact' to 'phone' to match schema

    if (!name || name.length < 2 || name.length > 50) {
        throw new Error("Name should be between 2-50 characters");
    }

    else if (!validator.isEmail(emailId)) {
        throw new Error("Invalid email id");
    }

    // validator.isMobilePhone handles international or specific locales like 'en-IN'
    else if (!phone || !validator.isMobilePhone(phone, 'en-IN')) {
        throw new Error("Invalid Indian phone number");
    }

    // Fixed the 'lenght' typo here
    else if (!password || password.length < 8 || password.length > 20) {
        throw new Error("Password should be between 8-20 characters");
    }

    else if (!validator.isStrongPassword(password)) {
        throw new Error("Password is too weak. Include uppercase, numbers, and symbols.");
    }
};
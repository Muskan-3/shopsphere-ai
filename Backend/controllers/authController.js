
import User from "../models/user.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LENGTH = 254;
const MIN_PASSWORD_LENGTH = 8;

const normalizeEmail = (email) =>
    typeof email === "string" ? email.trim().toLowerCase() : "";

const isAdminEmail = (email) => {
    const adminEmail = normalizeEmail(process.env.ADMIN_EMAIL);
    return adminEmail !== "" && email === adminEmail;
};

// Returns an error message, or null when the email and password are acceptable
const validateCredentials = (email, password) => {
    if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
        return "Please provide a valid email address";
    }

    if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
        return `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
    }

    return null;
};

// ================= SIGNUP USER =================

export const signupUser = async (req, res) => {
    try {
        // Step 1: Get user details
        const { password } = req.body ?? {};
        const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
        const email = normalizeEmail(req.body?.email);

        // Step 2: Validate input
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please provide all fields"
            });
        }

        const invalid = validateCredentials(email, password);

        if (invalid) {
            return res.status(400).json({
                message: invalid
            });
        }

        // Step 3: Check if user already exists
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        // Step 4: Hash password
        const hashPassword = await bcrypt.hash(password, 10);

        // Step 5: Create user
        await User.create({
            name,
            email,
            password: hashPassword,
            role: isAdminEmail(email) ? "admin" : "user"
        });

        // Step 6: Send response
        return res.status(201).json({
            message: "User registered successfully"
        });

    } catch (error) {
        // Two signups with the same email at the same time
        if (error.code === 11000) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        console.error("Signup error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// ================= LOGIN USER =================

export const loginUser = async (req, res) => {
    try {
        // Step 1: Get email and password
        const { password } = req.body ?? {};
        const email = normalizeEmail(req.body?.email);

        // Step 2: Validate input
        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide email and password"
            });
        }

        const invalid = validateCredentials(email, password);

        if (invalid) {
            return res.status(400).json({
                message: invalid
            });
        }

        // Step 3: Find user by email
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "Invalid credentials"
            });
        }

        // Step 4: Compare passwords
        const match = await bcrypt.compare(
            password,
            user.password
        );

        if (!match) {
            return res.status(400).json({
                message: "Invalid credentials"
            });
        }

        // Step 5: Promote the configured admin if they signed up as a normal user
        if (user.role !== "admin" && isAdminEmail(email)) {
            user.role = "admin";
            await user.save();
        }

        // Step 6: Generate JWT token
        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        // Step 7: Send response
        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

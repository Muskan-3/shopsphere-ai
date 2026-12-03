
import User from "../models/user.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// ================= SIGNUP USER =================

export const signupUser = async (req, res) => {
    try {
        // Step 1: Get user details
        const { name, email, password } = req.body;

        // Step 2: Validate input
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please provide all fields"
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
            password: hashPassword
        });

        // Step 6: Send response
        return res.status(201).json({
            message: "User registered successfully"
        });

    } catch (error) {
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
        const { email, password } = req.body;

        // Step 2: Validate input
        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide email and password"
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

        // Step 5: Generate JWT token
        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        // Step 6: Send response
        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

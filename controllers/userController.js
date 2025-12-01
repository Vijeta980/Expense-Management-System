const userModel = require('../models/userModel');
const bcrypt = require('bcryptjs'); // for password hashing

// LOGIN CONTROLLER
const loginController = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user by email
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        // Compare password (assuming it's hashed)
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: "Invalid credentials" });
        }

        // Remove password before sending response
        const { password: _, ...userData } = user._doc;

        res.status(200).json({ success: true, user: userData });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}

// REGISTER CONTROLLER
const registerController = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check if user already exists
        const existingUser = await userModel.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: "User already exists" });
        }

        // Hash password before saving
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new userModel({
            name,
            email,
            password: hashedPassword
        });

        await newUser.save();

        // Remove password from response
        const { password: _, ...userData } = newUser._doc;

        res.status(201).json({ success: true, user: userData });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}

module.exports = { loginController, registerController };

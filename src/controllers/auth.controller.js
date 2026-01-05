const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { success, error } = require('../utils/response');

exports.register = async (req, res) => {
    const { username, email, password } = req.body;

    // 1. Basic Validation
    if (!username || !email || !password) {
        return error(res, "Username, email, and password are required.", [], 400);
    }

    // 2. Email Format Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return error(res, "Invalid email address format.", [], 400);
    }

    // 3. Username Alphanumeric Validation
    const userRegex = /^[a-zA-Z0-9]+$/;
    if (!userRegex.test(username)) {
        return error(res, "Username must be alphanumeric (letters and numbers only).", [], 400);
    }

    // 4. Password Strength Validation
    // Min 8 chars, 1 Upper, 1 Lower, 1 Number, 1 Special
    const passRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passRegex.test(password)) {
        return error(res, "Password must be at least 8 characters long and include uppercase, lowercase, a number, and a special character.", [], 400);
    }

    try {
        // 5. Check uniqueness
        const [existing] = await pool.execute(
            'SELECT * FROM users WHERE email = ? OR username = ?', 
            [email, username]
        );

        if (existing.length > 0) {
            return error(res, "Email or Username already registered.", [], 400);
        }

        // 6. Hash Password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 7. Insert User (Default role: 'User')
        await pool.execute(
            'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
            [username, email, hashedPassword, 'User']
        );

        return success(res, "User registered successfully", null, 201);
    } catch (err) {
        return error(res, err.message, [], 500);
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return error(res, "Email and password are required.", [], 400);
    }

    try {
        // 1. Find User
        const [users] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
        const user = users[0];

        if (!user) {
            return error(res, "Invalid credentials.", [], 401);
        }

        // 2. Compare Password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return error(res, "Invalid credentials.", [], 401);
        }

        // 3. Generate JWT
        const token = jwt.sign(
    { 
        id: user.id,        // <--- THIS IS THE KEY! It must be 'id'
        role: user.role 
    }, 
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
        );
        return success(res, "Login successful", { token });
    } catch (err) {
        return error(res, err.message, [], 500);
    }
};
const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = 'maliniar_super_secret_key_2026'; // In production, use environment variables!

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname)));

// Authentication Middleware to protect routes
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid or expired token.' });
        req.user = user;
        next();
    });
};

// --- ROUTES ---

// 1. Register a new user
app.post('/api/register', async (req, res) => {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
        return res.status(400).json({ error: 'Please provide username, email, and password.' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const sql = `INSERT INTO users (username, email, password) VALUES (?, ?, ?)`;
        
        db.run(sql, [username, email, hashedPassword], function(err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    return res.status(400).json({ error: 'Username or Email already exists.' });
                }
                return res.status(500).json({ error: 'Database error.' });
            }
            
            // Generate token after successful registration
            const token = jwt.sign({ id: this.lastID, username }, JWT_SECRET, { expiresIn: '100y' });
            res.status(201).json({ message: 'User registered successfully!', token });
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error during registration.' });
    }
});

// 2. Login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: 'Please provide email and password.' });
    }

    const sql = `SELECT * FROM users WHERE email = ? OR username = ?`;
    db.get(sql, [email, email], async (err, user) => {
        if (err) return res.status(500).json({ error: 'Database error.' });
        if (!user) return res.status(400).json({ error: 'Invalid credentials.' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: 'Invalid credentials.' });

        const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '100y' });
        res.json({ message: 'Logged in successfully', token });
    });
});

// 3. Get User Profile (Protected)
app.get('/api/profile', authenticateToken, (req, res) => {
    const sql = `SELECT id, username, email, full_name, bio, avatar, profile_font, profile_fx, banner_color, created_at FROM users WHERE id = ?`;
    db.get(sql, [req.user.id], (err, user) => {
        if (err) return res.status(500).json({ error: 'Database error.' });
        if (!user) return res.status(404).json({ error: 'User not found.' });
        res.json(user);
    });
});

// 4. Update Profile (Protected)
app.put('/api/profile', authenticateToken, (req, res) => {
    const { full_name, bio, avatar, profile_font, profile_fx, banner_color } = req.body;
    const sql = `UPDATE users SET full_name = ?, bio = ?, avatar = ?, profile_font = ?, profile_fx = ?, banner_color = ? WHERE id = ?`;
    
    db.run(sql, [full_name, bio, avatar, profile_font, profile_fx, banner_color, req.user.id], function(err) {
        if (err) return res.status(500).json({ error: 'Database error.' });
        res.json({ message: 'Profile updated successfully!' });
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`=========================================`);
    console.log(`🚀 Maliniar Server running on port ${PORT}`);
    console.log(`👉 http://localhost:${PORT}`);
    console.log(`=========================================`);
});

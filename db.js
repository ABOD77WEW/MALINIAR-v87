const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Connect to SQLite Database (it will create database.sqlite if it doesn't exist)
const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to the database:', err.message);
    } else {
        console.log('Connected to the SQLite database successfully.');
    }
});

// Initialize Tables
db.serialize(() => {
    // Users Table for Login System
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            full_name TEXT,
            bio TEXT,
            avatar TEXT DEFAULT 'images/luffy.png',
            profile_font TEXT DEFAULT 'Nunito',
            profile_fx TEXT DEFAULT 'none',
            banner_color TEXT DEFAULT '#FF7B00',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.error('Error creating users table:', err.message);
        } else {
            console.log('Users table ready.');
            // Migration: Ensure profile_fx column exists if table was already created
            db.run(`ALTER TABLE users ADD COLUMN profile_fx TEXT DEFAULT 'none'`, (err) => {
                if (err && !err.message.includes('duplicate column name')) {
                    console.error('Migration error (profile_fx):', err.message);
                }
            });
        }
    });

    // You can add more tables here later (e.g., reviews, comments, bookmarks)
});

module.exports = db;

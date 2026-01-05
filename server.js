const express = require('express');
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Create in-memory database
const db = new sqlite3.Database(':memory:');

db.serialize(() => {
    db.run("CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, password TEXT, email TEXT)");
    db.run("INSERT INTO users (username, password, email) VALUES ('admin', 'admin123', 'admin@example.com')");
    db.run("INSERT INTO users (username, password, email) VALUES ('user1', 'password1', 'user1@example.com')");
});

// Root route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Vulnerability: SQL Injection
app.get('/users', (req, res) => {
    const { search } = req.query;
    // Vulnerable query - directly concatenating user input
    const sql = `SELECT * FROM users WHERE username LIKE '%${search}%'`;
    db.all(sql, (err, rows) => {
        if (err) {
            res.status(500).send('Database error');
            return;
        }
        res.json(rows);
    });
});

// Vulnerability: Command Injection
app.get('/ping', (req, res) => {
    const { host } = req.query;
    const { exec } = require('child_process');
    // Vulnerable - directly using user input in command
    exec(`ping -c 1 ${host}`, (error, stdout, stderr) => {
        if (error) {
            res.status(500).send('Command execution failed');
            return;
        }
        res.send(`<pre>${stdout}</pre>`);
    });
});

// Vulnerability: Path Traversal
app.get('/files', (req, res) => {
    const { filename } = req.query;
    const filePath = path.join(__dirname, 'uploads', filename);
    // Vulnerable - no path validation
    fs.readFile(filePath, 'utf8', (err, data) => {
        if (err) {
            res.status(404).send('File not found');
            return;
        }
        res.send(data);
    });
});

// Vulnerability: XSS - Reflected
app.get('/search', (req, res) => {
    const { q } = req.query;
    // Vulnerable - directly echoing user input
    res.send(`<h2>Search results for: ${q}</h2><p>No results found.</p>`);
});

// Vulnerability: XSS - Stored
app.post('/comment', [
    body('comment').isLength({ min: 1 }).trim().escape()
], (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(422).json({ errors: errors.array() });
    }
    
    // Vulnerability: Stored XSS - not properly sanitizing before storage
    const comment = req.body.comment;
    // In a real app, this would store in a database
    res.send(`<div>Comment saved: ${comment}</div>`);
});

// Vulnerability: Insecure Direct Object Reference
app.get('/profile/:id', (req, res) => {
    const userId = req.params.id;
    // Vulnerable - no authorization check
    db.get(`SELECT username, email FROM users WHERE id = ${userId}`, (err, row) => {
        if (err || !row) {
            res.status(404).send('User not found');
            return;
        }
        res.json(row);
    });
});

// Vulnerability: Hardcoded credentials
const API_KEY = 'SUPER_SECRET_API_KEY_12345';
app.get('/api/protected', (req, res) => {
    const key = req.headers['x-api-key'];
    if (key !== API_KEY) {
        res.status(401).send('Unauthorized');
        return;
    }
    res.json({ message: 'Access granted', data: 'secret_data' });
});

// Vulnerability: Missing Content Security Policy
app.get('/dashboard', (req, res) => {
    res.send(`
        <html>
        <head><title>Dashboard</title></head>
        <body>
            <h1>Admin Dashboard</h1>
            <p>Welcome to the dashboard</p>
        </body>
        </html>
    `);
});

// Vulnerability: Weak Session Management (if sessions were implemented)
// Vulnerability: Improper Error Handling
app.get('/error', (req, res) => {
    // Exposing internal details
    throw new Error('Internal server error occurred');
});

// Vulnerability: Security Headers Missing
app.get('/sensitive', (req, res) => {
    // No security headers set
    res.send('Sensitive information');
});

app.listen(PORT, () => {
    console.log(`Vulnerable app listening at http://localhost:${PORT}`);
});
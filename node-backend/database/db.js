const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const fs = require('fs');

// Render persistent disk or tmp (since Render files are ephemeral)
// In production, use process.env.RENDER_DISK_PATH if you attached a disk, 
// otherwise use /tmp for temporary storage (data lost on restart) or just local file for read-only.
// For this hackathon, we'll try to use a writable path.
const dbPath = process.env.RENDER_DISK_PATH
    ? path.join(process.env.RENDER_DISK_PATH, 'career_advisor.db')
    : (process.env.NODE_ENV === 'production' || process.env.RENDER)
    ? path.join('/tmp', 'career_advisor.db') // Writable Ephemeral Storage for Render
    : path.resolve(__dirname, 'career_advisor.db'); // Local Dev

console.log(`Using database file at: ${dbPath}`);

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database ' + dbPath + ': ' + err.message);
    } else {
        console.log('Connected to the SQLite database.');
        
        // Use serialize to ensure tables are created BEFORE seeding
        db.serialize(() => {
            console.log("🛠️  Initializing Database Schema...");
            const createTables = require('./schema');
            createTables();

            // Avoid replacing an existing catalog on restart.
            db.get('SELECT 1 FROM careers LIMIT 1', (err, row) => {
                if (err) return console.error('Catalog check failed', err);
                db.serialize(() => {
                    if (!row) require('./seed')(db);
                    db.run(`INSERT INTO colleges (name, location, district, city, field, type, website, details_link)
                        SELECT 'Nandha Engineering College', 'Erode, Tamil Nadu', 'Erode', 'Erode',
                            'Engineering', 'Autonomous', 'https://nandhaengg.org/', 'https://nandhaengg.org/'
                        WHERE NOT EXISTS (SELECT 1 FROM colleges WHERE name = 'Nandha Engineering College' COLLATE NOCASE)`);
                });
            });
        });
    }
});

module.exports = db;

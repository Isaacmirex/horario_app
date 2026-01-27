// Script to export data directly from SQLite file (bypasses .env)
const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'prisma', 'dev.db');

try {
    console.log('Opening SQLite database:', dbPath);
    const db = new Database(dbPath, { readonly: true });
    
    // Get users
    const users = db.prepare('SELECT * FROM User').all();
    console.log(`Found ${users.length} users`);
    
    // Get schedules
    const schedules = db.prepare('SELECT * FROM Schedule').all();
    console.log(`Found ${schedules.length} schedules`);
    
    const data = {
        users,
        schedules,
        exportedAt: new Date().toISOString()
    };
    
    const outputPath = path.join(__dirname, '..', 'data-export.json');
    fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
    console.log('Data exported to:', outputPath);
    
    db.close();
} catch (error) {
    console.error('Export failed:', error.message);
    
    // Fallback: try with sqlite3
    console.log('\\nTrying alternative approach...');
}

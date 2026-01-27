// Script to import data to Supabase PostgreSQL
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function importData() {
    try {
        // Read exported data
        const dataPath = path.join(__dirname, '..', 'data-export.json');
        const rawData = fs.readFileSync(dataPath, 'utf-8');
        const data = JSON.parse(rawData);
        
        console.log('Starting import to Supabase...');
        console.log(`Users to import: ${data.users.length}`);
        console.log(`Schedules to import: ${data.schedules.length}`);
        
        // Import users first
        console.log('\nImporting users...');
        for (const user of data.users) {
            try {
                await prisma.user.upsert({
                    where: { id: user.id },
                    update: {
                        name: user.name,
                        email: user.email,
                        password: user.password,
                        role: user.role,
                        createdAt: new Date(user.createdAt),
                        updatedAt: new Date(user.updatedAt)
                    },
                    create: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        password: user.password,
                        role: user.role,
                        createdAt: new Date(user.createdAt),
                        updatedAt: new Date(user.updatedAt)
                    }
                });
                console.log(`  ✓ User: ${user.email}`);
            } catch (error) {
                console.error(`  ✗ Failed to import user ${user.email}:`, error.message);
            }
        }
        
        // Import schedules
        console.log('\nImporting schedules...');
        for (const schedule of data.schedules) {
            try {
                await prisma.schedule.upsert({
                    where: { id: schedule.id },
                    update: {
                        title: schedule.title,
                        startTime: new Date(schedule.startTime),
                        endTime: new Date(schedule.endTime),
                        userId: schedule.userId,
                        requestorName: schedule.requestorName,
                        createdAt: new Date(schedule.createdAt),
                        updatedAt: new Date(schedule.updatedAt),
                        status: schedule.status,
                        caseCount: schedule.caseCount
                    },
                    create: {
                        id: schedule.id,
                        title: schedule.title,
                        startTime: new Date(schedule.startTime),
                        endTime: new Date(schedule.endTime),
                        userId: schedule.userId,
                        requestorName: schedule.requestorName,
                        createdAt: new Date(schedule.createdAt),
                        updatedAt: new Date(schedule.updatedAt),
                        status: schedule.status,
                        caseCount: schedule.caseCount
                    }
                });
                console.log(`  ✓ Schedule: ${schedule.title}`);
            } catch (error) {
                console.error(`  ✗ Failed to import schedule ${schedule.title}:`, error.message);
            }
        }
        
        console.log('\n✅ Import completed!');
        
        // Verify counts
        const userCount = await prisma.user.count();
        const scheduleCount = await prisma.schedule.count();
        console.log(`\nVerification:`);
        console.log(`  Users in database: ${userCount}`);
        console.log(`  Schedules in database: ${scheduleCount}`);
        
    } catch (error) {
        console.error('Import failed:', error);
    } finally {
        await prisma.$disconnect();
    }
}

importData();

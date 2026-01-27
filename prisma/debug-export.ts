
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function debugData() {
    try {
        console.log('--- Debugging Export Data ---');

        // 1. Find the user
        const email = 'isaacmirex@gmail.com';
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            console.error(`User with email ${email} not found.`);
            return;
        }

        console.log('User found:', { id: user.id, name: user.name, email: user.email, role: user.role });

        // 2. Count all schedules for this user
        const totalSchedules = await prisma.schedule.count({
            where: { userId: user.id },
        });
        console.log(`Total schedules for user ${user.id}: ${totalSchedules}`);

        // 3. Simulate the query from fetchScheduleReport for THIS MONTH
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        endOfMonth.setHours(23, 59, 59, 999);

        console.log(`Querying for range: ${startOfMonth.toISOString()} to ${endOfMonth.toISOString()}`);

        const schedules = await prisma.schedule.findMany({
            where: {
                userId: user.id,
                startTime: {
                    gte: startOfMonth,
                    lte: endOfMonth,
                },
            },
        });

        console.log(`Schedules found in range: ${schedules.length}`);
        if (schedules.length > 0) {
            console.log('Sample schedule:', schedules[0]);
        } else {
            // 4. If no schedules this month, check if there are ANY schedules and their dates
            const anySchedule = await prisma.schedule.findFirst({
                where: { userId: user.id }
            });
            if (anySchedule) {
                console.log('User has schedules outside this range. Sample date:', anySchedule.startTime);
            }
        }

    } catch (error) {
        console.error('Error during debug:', error);
    } finally {
        await prisma.$disconnect();
    }
}

debugData();

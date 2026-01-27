import prisma from '@/lib/prisma';
import { auth } from '@/auth';
import { User, Schedule } from '@prisma/client';

export async function fetchUsers(): Promise<User[]> {
    try {
        const session = await auth();
        if (session?.user?.role !== 'ADMIN') {
            throw new Error('Unauthorized');
        }
        const users = await prisma.user.findMany({
            orderBy: { name: 'asc' },
        });
        return users;
    } catch (error) {
        console.error('Database Error:', error);
        throw new Error('Failed to fetch users.');
    }
}

export async function fetchUserSchedules(): Promise<Schedule[]> {
    try {
        const session = await auth();
        if (!session?.user?.email) {
            return [];
        }

        // If Admin, maybe see all? Or just their own? 
        // Requirement: "el administrador sea mi usuario" (Admin is me). 
        // Usually Admin wants to assign schedules.
        // Let's assume User sees ONLY their schedules.

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: { schedules: true }
        });

        return user?.schedules || [];
    } catch (error) {
        console.error('Database Error:', error);
        throw new Error('Failed to fetch schedules.');
    }
}

export async function fetchAdminSchedules(month?: number, year?: number) {
    try {
        const session = await auth();
        // if (session?.user?.role !== 'ADMIN') {
        //     throw new Error('Unauthorized');
        // }

        const whereClause: any = {};

        // If not admin, restrict to own user ID
        if (session?.user?.role !== 'ADMIN') {
            // @ts-ignore
            whereClause.userId = session.user.id;
        }

        if (month !== undefined && year !== undefined) {
            const startDate = new Date(year, month, 1);
            const endDate = new Date(year, month + 1, 0); // Last day of month
            whereClause.startTime = {
                gte: startDate,
                lte: endDate,
            };
        }

        const schedules = await prisma.schedule.findMany({
            where: whereClause,
            include: {
                user: {
                    select: { name: true, email: true },
                },
            },
            orderBy: { startTime: 'desc' }, // Order by start time makes more sense for timeline
        });

        return schedules;
    } catch (error) {
        console.error('Database Error:', error);
        throw new Error('Failed to fetch admin schedules.');
    }
}

export async function fetchScheduleReport(startDate: string, endDate: string) {
    const fs = require('fs');
    const path = require('path');
    const logPath = path.join(process.cwd(), 'debug-report.txt');

    try {
        const session = await auth();

        // Log start of request
        fs.appendFileSync(logPath, `\n[${new Date().toISOString()}] Request: ${startDate} to ${endDate}\n`);
        fs.appendFileSync(logPath, `User: ${session?.user?.email} (ID: ${session?.user?.id}, Role: ${session?.user?.role})\n`);

        // Allow both ADMIN and USER, but filter for USER
        if (!session?.user) {
            fs.appendFileSync(logPath, `No session user found.\n`);
            return [];
        }

        // Parse ISO strings directly from client (which include the full Start-End range in UTC)
        const start = new Date(startDate);
        const end = new Date(endDate);

        fs.appendFileSync(logPath, `Querying Range (ISO): ${startDate} to ${endDate}\n`);

        const whereClause: any = {
            startTime: {
                gte: start,
                lte: end,
            }
        };

        // If not admin, restrict to own user ID
        if (session.user.role !== 'ADMIN') {
            // @ts-ignore
            whereClause.userId = session.user.id;
            fs.appendFileSync(logPath, `Filtering by user ID: ${session.user.id}\n`);
        } else {
            fs.appendFileSync(logPath, `Admin role detected, no user filter.\n`);
        }

        const schedules = await prisma.schedule.findMany({
            where: whereClause,
            include: {
                user: {
                    select: { name: true, email: true },
                },
            },
            orderBy: {
                startTime: 'desc',
            },
        });

        fs.appendFileSync(logPath, `Found ${schedules.length} schedules.\n`);
        if (schedules.length > 0) {
            fs.appendFileSync(logPath, `Sample ID: ${schedules[0].id}\n`);
        }

        return schedules;
    } catch (error) {
        fs.appendFileSync(logPath, `Error: ${error}\n`);
        throw error;
    }
}

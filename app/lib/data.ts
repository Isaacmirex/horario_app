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
    try {
        const session = await auth();

        // Log start of request (using console.log for Vercel compatibility)
        console.log(`[Report] Request: ${startDate} to ${endDate}`);
        console.log(`[Report] User: ${session?.user?.email} (Role: ${session?.user?.role})`);

        // Allow both ADMIN and USER, but filter for USER
        if (!session?.user) {
            console.log('[Report] No session user found.');
            return [];
        }

        // Parse ISO strings directly from client (which include the full Start-End range in UTC)
        const start = new Date(startDate);
        const end = new Date(endDate);

        console.log(`[Report] Querying Range: ${start.toISOString()} to ${end.toISOString()}`);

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
            console.log(`[Report] Filtering by user ID: ${session.user.id}`);
        } else {
            console.log('[Report] Admin role detected, no user filter.');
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

        console.log(`[Report] Found ${schedules.length} schedules.`);

        return schedules;
    } catch (error) {
        console.error('[Report] Error:', error);
        throw error;
    }
}

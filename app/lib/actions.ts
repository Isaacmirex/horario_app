'use server';

import { signIn, signOut } from '@/auth';
import { AuthError } from 'next-auth';
import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { auth } from '@/auth';
import { fetchScheduleReport } from '@/app/lib/data';

export async function authenticate(
    prevState: string | undefined,
    formData: FormData,
) {
    try {
        await signIn('credentials', {
            ...Object.fromEntries(formData),
            redirectTo: '/admin', // Explicitly redirect to /admin
        });
    } catch (error) {
        if (error instanceof AuthError) {
            switch (error.type) {
                case 'CredentialsSignin':
                    return 'Invalid credentials.';
                default:
                    return 'Something went wrong.';
            }
        }
        throw error;
    }
}

const ScheduleCreateSchema = z.object({
    title: z.string().min(1, 'Title is required'),
    startTime: z.string(),
    endTime: z.string(),
    caseCount: z.string(),
    requestorName: z.string(),
});

export async function createSchedule(prevState: any, formData: FormData) {
    const session = await auth();
    if (!session?.user) {
        return { message: 'Not authenticated' };
    }

    const title = formData.get('title') as string;
    const validatedFields = ScheduleCreateSchema.safeParse({
        title: formData.get('title'),
        startTime: formData.get('startTime'),
        endTime: formData.get('endTime'),
        caseCount: formData.get('caseCount'),
        requestorName: formData.get('requestorName'),
    });

    if (!validatedFields.success) {
        return { message: 'Missing fields', errors: validatedFields.error.flatten().fieldErrors };
    }

    const { startTime, endTime, caseCount, requestorName } = validatedFields.data;

    // Parse dates with Ecuador timezone (UTC-5)
    // datetime-local gives us "YYYY-MM-DDTHH:mm", we need to interpret as Ecuador local time
    const parseLocalDate = (dateStr: string) => {
        // Check if already has timezone info (Z or +HH:MM or -HH:MM at the end)
        const hasTimezone = /[Z]|[+-]\d{2}:\d{2}$/.test(dateStr);
        if (hasTimezone) {
            return new Date(dateStr);
        }
        // datetime-local format is "YYYY-MM-DDTHH:mm"
        // Add seconds and Ecuador timezone offset (UTC-5)
        return new Date(dateStr + ':00-05:00');
    };
    const startTimeLocal = parseLocalDate(startTime);
    const endTimeLocal = parseLocalDate(endTime);

    try {
        await prisma.schedule.create({
            data: {
                title,
                startTime: startTimeLocal,
                endTime: endTimeLocal,
                caseCount: caseCount,
                requestorName: requestorName,
                status: 'Pendiente',
                userId: session.user.id, // Linked to current user (creator) or optional if designed that way
            },
        });
    } catch (e) {
        console.error(e);
        return { message: 'Database Error: Failed to Create Schedule.' };
    }

    revalidatePath('/admin');
    redirect('/admin');
}

export async function updateStatus(id: string, newStatus: string) {
    const session = await auth();
    if (!session?.user) {
        throw new Error('Not authenticated');
    }

    try {
        const existingSchedule = await prisma.schedule.findUnique({ where: { id } });
        if (!existingSchedule) {
            return { message: 'Schedule not found' };
        }

        const isOwner = existingSchedule.userId === session.user.id;
        const isAdmin = session.user.role === 'ADMIN';

        // Only admin can change status, or owner can change their own
        if (!isAdmin && !isOwner) {
            throw new Error('Unauthorized');
        }

        await prisma.schedule.update({
            where: { id },
            data: { status: newStatus },
        });

        revalidatePath('/admin');
        return { message: 'Success' };
    } catch (error) {
        console.error('Failed to update status:', error);
        return { message: 'Database Error: Failed to Update Status.' };
    }
}

export async function updateSchedule(prevState: any, formData: FormData) {
    const session = await auth();
    if (!session?.user) {
        return { message: 'Not authenticated' };
    }

    const id = formData.get('id') as string;
    const title = formData.get('title') as string;
    const caseCount = formData.get('caseCount') as string;
    const startTime = formData.get('startTime') as string;
    const endTime = formData.get('endTime') as string;
    const requestorName = formData.get('requestorName') as string;

    try {
        // Fetch existing schedule to check ownership/permissions
        const existingSchedule = await prisma.schedule.findUnique({ where: { id } });

        if (!existingSchedule) {
            return { message: 'Schedule not found' };
        }

        const isOwner = existingSchedule.userId === session.user.id;
        const isAdmin = session.user.role === 'ADMIN';

        if (!isAdmin && (!isOwner || existingSchedule.status !== 'Pendiente')) {
            return { message: 'Unauthorized: You can only edit your own pending schedules.' };
        }

        // Parse dates with Ecuador timezone (UTC-5)
        const parseLocalDate = (dateStr: string) => {
            // Check if already has timezone info (Z or +HH:MM or -HH:MM at the end)
            const hasTimezone = /[Z]|[+-]\d{2}:\d{2}$/.test(dateStr);
            if (hasTimezone) {
                return new Date(dateStr);
            }
            // datetime-local format is "YYYY-MM-DDTHH:mm"
            // Add seconds and Ecuador timezone offset (UTC-5)
            return new Date(dateStr + ':00-05:00');
        };
        const startTimeLocal = parseLocalDate(startTime);
        const endTimeLocal = parseLocalDate(endTime);

        await prisma.schedule.update({
            where: { id },
            data: {
                title,
                caseCount,
                startTime: startTimeLocal,
                endTime: endTimeLocal,
                requestorName,
            },
        });
    } catch (error) {
        console.error('Failed to update schedule:', error);
        return { message: 'Database Error: Failed to Update Schedule.' };
    }

    revalidatePath('/admin');
    return { message: 'Success' };
}

export async function deleteSchedule(id: string) {
    const session = await auth();
    if (!session?.user) {
        throw new Error('Not authenticated');
    }

    try {
        const existingSchedule = await prisma.schedule.findUnique({ where: { id } });
        if (!existingSchedule) {
            return { message: 'Schedule not found' };
        }

        const isOwner = existingSchedule.userId === session.user.id;
        const isAdmin = session.user.role === 'ADMIN';

        if (!isAdmin && (!isOwner || existingSchedule.status !== 'Pendiente')) {
            throw new Error('Unauthorized');
        }

        await prisma.schedule.delete({
            where: { id },
        });
        revalidatePath('/admin');
        return { message: 'Success' };
    } catch (error) {
        console.error('Failed to delete schedule:', error);
        return { message: 'Database Error: Failed to Delete Schedule.' };
    }
}

export async function getReportData(startDate: string, endDate: string) {
    return await fetchScheduleReport(startDate, endDate);
}

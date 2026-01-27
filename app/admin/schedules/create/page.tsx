import { fetchUsers } from '@/app/lib/data';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import CreateScheduleForm from '@/app/ui/create-schedule-form';

export const dynamic = 'force-dynamic';

export default async function CreateSchedulePage() {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') {
        redirect('/dashboard');
    }

    const users = await fetchUsers();

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
            <div className="relative w-full max-w-lg">
                <a
                    href="/admin"
                    className="absolute top-4 right-4 z-10 text-gray-400 hover:text-black transition"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </a>
                <CreateScheduleForm users={users} />
            </div>
        </div>
    );
}

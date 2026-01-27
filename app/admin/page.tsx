import { auth, signOut } from '@/auth';
import { redirect } from 'next/navigation';
import { fetchAdminSchedules } from '@/app/lib/data';
import PrintReportModal from '@/app/ui/print-report-modal';
import ScheduleList from '@/app/ui/schedule-list';
import Link from 'next/link';
import React from 'react';
import CreateScheduleModal from '@/app/ui/create-schedule-modal';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard(props: { searchParams: Promise<{ month?: string, year?: string }> }) {
    const searchParams = await props.searchParams;
    const session = await auth();

    if (!session?.user) {
        redirect('/login');
    }

    // Role check removed: Allow all users to access this dashboard

    const currentDate = new Date();
    const selectedYear = searchParams.year ? parseInt(searchParams.year) : currentDate.getFullYear();
    const selectedMonth = searchParams.month ? parseInt(searchParams.month) : currentDate.getMonth();

    // Fetch ALL (No pagination)
    const schedules = await fetchAdminSchedules(selectedMonth, selectedYear);

    const months = [
        "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
        "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ];

    return (
        <div className="flex h-screen bg-white">
            {/* Sidebar - History */}
            <aside className="w-64 bg-gray-50 border-r border-gray-200 p-6 hidden md:flex flex-col print:hidden">
                <div className="mb-8">
                    <h2 className="text-xl font-bold text-black mb-4">Historial</h2>
                    {/* Year Selector with Arrows */}
                    <div className="flex items-center justify-between bg-white border border-gray-200 rounded-lg p-2 mb-4">
                        <Link
                            href={`/admin?year=${selectedYear - 1}&month=0`}
                            className="p-1 hover:bg-gray-100 rounded text-black"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                            </svg>
                        </Link>
                        <span className="font-bold text-black text-lg">{selectedYear}</span>
                        <Link
                            href={`/admin?year=${selectedYear + 1}&month=0`}
                            className="p-1 hover:bg-gray-100 rounded text-black"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                            </svg>
                        </Link>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto space-y-1">
                    {months.map((month, index) => (
                        <Link
                            key={month}
                            href={`/admin?year=${selectedYear}&month=${index}`}
                            className={`block w-full text-left px-3 py-2 rounded-md transition text-sm font-medium ${selectedMonth === index ? 'bg-black text-white font-bold' : 'text-gray-600 hover:bg-gray-100 hover:text-black'}`}
                        >
                            {month}
                        </Link>
                    ))}
                </div>

                <div className="mt-auto pt-6 border-t border-gray-200">
                    <form
                        action={async () => {
                            'use server';
                            await signOut();
                        }}
                    >
                        <button className="flex items-center text-sm font-medium text-red-600 hover:text-red-800 transition w-full">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75" />
                            </svg>
                            Cerrar Sesión
                        </button>
                    </form>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto p-8 relative">
                <div className="max-w-7xl mx-auto print:w-full print:max-w-none">
                    <header className="flex justify-between items-center mb-8 print:hidden">
                        <div>
                            <h1 className="text-3xl font-bold text-black">
                                Hola, {session?.user?.name || session?.user?.email}
                            </h1>
                            <p className="text-gray-600">
                                Panel de Control - {months[selectedMonth]} {selectedYear}
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <PrintReportModal />
                            <CreateScheduleModal />
                        </div>
                    </header>

                    {/* Print Header */}
                    <div className="hidden print:block mb-8 text-center">
                        <div className="flex justify-between text-xs text-gray-500 mb-2 border-b border-gray-300 pb-1">
                            <span>Create Next App</span>
                            <span>{new Date().toLocaleTimeString()}</span>
                        </div>
                        <h1 className="text-2xl font-bold text-black pb-2 mb-2">
                            Reporte - {months[selectedMonth]} {selectedYear}
                        </h1>
                        <div className="flex justify-around w-full text-base text-black font-medium border-b-2 border-black pb-4 mb-4">
                            <span>Autor: {session.user.name || session.user.email}</span>
                            <span>Generado: {new Date().toLocaleDateString()}</span>
                        </div>
                    </div>

                    {/* Schedule List (Accordion) */}
                    <ScheduleList schedules={schedules as any} />

                </div>
            </main>

            {/* Global Print Styles - Only for printing admin page without modal */}
            <style>{`
                @media print {
                    /* Basic print setup */
                    html, body {
                        height: auto !important;
                        overflow: visible !important;
                        background: white !important;
                    }
                    
                    /* Hide navigation */
                    aside, nav, button {
                        display: none !important;
                    }
                    
                    /* Tailwind print utilities */
                    .print\\:hidden { display: none !important; }
                    .print\\:block { display: block !important; }
                }
            `}</style>
        </div>
    );
}

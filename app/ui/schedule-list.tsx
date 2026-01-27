'use client';

import { useState } from 'react';
import EditScheduleModal from '@/app/ui/edit-schedule-modal';
import StatusSelect from '@/app/ui/status-select';

interface Schedule {
    id: string;
    title: string;
    startTime: Date;
    endTime: Date;
    status: string;
    caseCount: string;
    requestorName: string;
    user?: {
        name: string | null;
        email: string | null;
    } | null;
}

interface ScheduleListProps {
    schedules: Schedule[];
}

export default function ScheduleList({ schedules }: ScheduleListProps) {
    // Group by Week
    const getWeek = (date: Date) => {
        const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
        const dayNum = d.getUTCDay() || 7;
        d.setUTCDate(d.getUTCDate() + 4 - dayNum);
        const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
    };

    const schedulesByWeek: { [key: string]: Schedule[] } = {};
    schedules.forEach(schedule => {
        const weekNum = getWeek(new Date(schedule.startTime));
        const key = `Semana ${weekNum}`;
        if (!schedulesByWeek[key]) {
            schedulesByWeek[key] = [];
        }
        schedulesByWeek[key].push(schedule);
    });

    const weekKeys = Object.keys(schedulesByWeek);
    // Default: First week expanded, others collapsed? Or all collapsed?
    // User: "semana uno las actividades, luego semana dos... con ese delizar"
    // Let's default to the *current* week or just the first one. 
    // Or maybe just the first one to save space.
    // Actually, user asked for a button to "show all".
    const [expandedWeeks, setExpandedWeeks] = useState<Set<string>>(new Set([weekKeys[0]]));

    const toggleWeek = (week: string) => {
        const newExpanded = new Set(expandedWeeks);
        if (newExpanded.has(week)) {
            newExpanded.delete(week);
        } else {
            newExpanded.add(week);
        }
        setExpandedWeeks(newExpanded);
    };

    const toggleAll = () => {
        if (expandedWeeks.size === weekKeys.length) {
            setExpandedWeeks(new Set());
        } else {
            setExpandedWeeks(new Set(weekKeys));
        }
    };

    return (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden print:border-black print:shadow-none print:mt-0 flex flex-col">
            <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-end print:hidden">
                <button
                    onClick={toggleAll}
                    className="text-sm font-medium text-blue-600 hover:text-blue-800 transition"
                >
                    {expandedWeeks.size === weekKeys.length ? 'Contraer Todo' : 'Mostrar Todo'}
                </button>
            </div>

            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50 print:bg-gray-100">
                    <tr>
                        <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-black uppercase tracking-wider border-r border-gray-200 print:text-black print:border-black">
                            ¿Quién lo solicitó?
                        </th>
                        <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-black uppercase tracking-wider border-r border-gray-200 print:text-black print:border-black">
                            Proceso
                        </th>
                        <th scope="col" className="px-6 py-4 text-center text-xs font-bold text-black uppercase tracking-wider border-r border-gray-200 print:text-black print:border-black">
                            Nº de casos
                        </th>
                        <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-black uppercase tracking-wider border-r border-gray-200 print:text-black print:border-black">
                            Fecha inicio
                        </th>
                        <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-black uppercase tracking-wider border-r border-gray-200 print:text-black print:border-black">
                            Fecha fin
                        </th>
                        <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-black uppercase tracking-wider print:text-black border-r border-gray-200">
                            Estado
                        </th>
                        <th scope="col" className="px-6 py-4 text-center text-xs font-bold text-black uppercase tracking-wider print:hidden">
                            Acción
                        </th>
                    </tr>
                </thead>
                {weekKeys.length === 0 && (
                    <tbody className="bg-white">
                        <tr>
                            <td colSpan={7} className="px-6 py-10 text-center text-gray-500">
                                No hay solicitudes registradas en este mes.
                            </td>
                        </tr>
                    </tbody>
                )}
                {weekKeys.map((week) => (
                    <tbody key={week} className="bg-white divide-y divide-gray-200 print:divide-black border-b border-gray-200">
                        {/* Week Header - Clickable */}
                        <tr
                            onClick={() => toggleWeek(week)}
                            className="bg-gray-100 hover:bg-gray-200 cursor-pointer transition print:bg-gray-200 print:cursor-default"
                        >
                            <td colSpan={7} className="px-6 py-3 text-sm font-bold text-gray-800 print:text-black flex items-center justify-between">
                                <span>{week}</span>
                                <span className="print:hidden text-gray-500">
                                    {expandedWeeks.has(week) ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
                                        </svg>
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                                        </svg>
                                    )}
                                </span>
                            </td>
                        </tr>
                        {/* Rows - Always in DOM, hidden via CSS when collapsed */}
                        {schedulesByWeek[week].map((schedule) => (
                            <tr key={schedule.id} className={`hover:bg-gray-50 transition-colors print:hover:bg-transparent item-row ${!expandedWeeks.has(week) ? 'hidden print:table-row' : ''}`}>
                                <td className="px-6 py-4 whitespace-normal text-sm font-medium text-black border-r border-gray-100 print:border-black">
                                    {schedule.requestorName || schedule.user?.name || schedule.user?.email || '-'}
                                </td>
                                <td className="px-6 py-4 whitespace-normal text-sm text-black border-r border-gray-100 print:border-black">
                                    {schedule.title}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-black text-center border-r border-gray-100 print:border-black">
                                    {schedule.caseCount}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-black border-r border-gray-100 print:border-black">
                                    {new Date(schedule.startTime).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-black border-r border-gray-100 print:border-black">
                                    {new Date(schedule.endTime).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-black border-r border-gray-100 print:border-black">
                                    <div className="print:hidden">
                                        <StatusSelect id={schedule.id} currentStatus={schedule.status} />
                                    </div>
                                    <div className="hidden print:block font-bold">
                                        {schedule.status}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-black print:hidden">
                                    {schedule.status === 'Pendiente' && (
                                        <EditScheduleModal schedule={schedule} />
                                    )}
                                    <button
                                        onClick={async () => {
                                            if (confirm('¿Estás seguro de que quieres eliminar esta solicitud?')) {
                                                await import('@/app/lib/actions').then(mod => mod.deleteSchedule(schedule.id));
                                            }
                                        }}
                                        className="text-red-600 hover:text-red-900 transition ml-2"
                                        title="Eliminar"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                                        </svg>
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                ))}
            </table>
            <style jsx>{`
                @media print {
                    .item-row { display: table-row !important; }
                    .hidden { display: table-row !important; }
                    tr.hidden { display: table-row !important; }
                }
            `}</style>
        </div>
    );
}

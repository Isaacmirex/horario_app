
'use client';

import { useActionState } from 'react';
import { createSchedule } from '@/app/lib/actions';
import { User } from '@prisma/client';
import Link from 'next/link';

export default function CreateScheduleForm({ users }: { users: User[] }) {
    const [state, dispatch] = useActionState(createSchedule, undefined);

    return (
        <div className="bg-white p-8 rounded-xl shadow-2xl max-w-lg w-full border border-gray-100">
            <h2 className="text-2xl font-bold mb-6 text-center text-black">Create Schedule</h2>
            <form action={dispatch} className="space-y-5">
                {/* Requestor Name (Manual Input) */}
                <div>
                    <label htmlFor="requestorName" className="block text-sm font-medium text-black mb-1">¿Quién lo solicitó?</label>
                    <input
                        id="requestorName"
                        name="requestorName"
                        type="text"
                        required
                        placeholder="e.g. Ronald Moreira"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent text-black"
                    />
                    {state?.errors?.requestorName && <p className="text-sm text-red-600 mt-1">{state.errors.requestorName}</p>}
                </div>

                {/* Title */}
                <div>
                    <label htmlFor="title" className="block text-sm font-medium text-black mb-1">Proceso</label>
                    <input
                        id="title"
                        name="title"
                        type="text"
                        required
                        placeholder="e.g. Entrega de Vehículo"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent text-black placeholder-gray-400"
                    />
                    {state?.errors?.title && <p className="text-sm text-red-600 mt-1">{state.errors.title}</p>}
                </div>

                {/* Case Count (Text) */}
                <div>
                    <label htmlFor="caseCount" className="block text-sm font-medium text-black mb-1">Nº de casos</label>
                    <input
                        id="caseCount"
                        name="caseCount"
                        type="text"
                        defaultValue="1"
                        required
                        placeholder="e.g. 30 o 'Modificar el SP...'"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent text-black"
                    />
                    {state?.errors?.caseCount && <p className="text-sm text-red-600 mt-1">{state.errors.caseCount}</p>}
                </div>

                {/* Start Time */}
                <div>
                    <label htmlFor="startTime" className="block text-sm font-medium text-black mb-1">Fecha inicio</label>
                    <input
                        id="startTime"
                        name="startTime"
                        type="datetime-local"
                        defaultValue={new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent text-black"
                    />
                    {state?.errors?.startTime && <p className="text-sm text-red-600 mt-1">{state.errors.startTime}</p>}
                </div>

                {/* End Time */}
                <div>
                    <label htmlFor="endTime" className="block text-sm font-medium text-black mb-1">Fecha fin</label>
                    <input
                        id="endTime"
                        name="endTime"
                        type="datetime-local"
                        defaultValue={new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent text-black"
                    />
                    {state?.errors?.endTime && <p className="text-sm text-red-600 mt-1">{state.errors.endTime}</p>}
                </div>

                {/* General Message */}
                {state?.message && <p className={`text-sm text-center font-medium ${state.message.includes('Created') ? 'text-green-600' : 'text-red-600'}`}>{state.message}</p>}

                {/* Actions */}
                <div className="flex gap-4 pt-2">
                    <Link
                        href="/admin"
                        className="w-1/2 px-4 py-2 text-black bg-gray-200 rounded-lg hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 transition text-center font-medium"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        className="w-1/2 px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 transition font-medium"
                    >
                        Create
                    </button>
                </div>
            </form>
        </div>
    );
}

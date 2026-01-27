'use client';

import { useState, useActionState, useEffect } from 'react';
import { createSchedule } from '@/app/lib/actions';
// The useRouter import is no longer needed as the component doesn't explicitly navigate.
// import { useRouter } from 'next/navigation';

export default function CreateScheduleModal() {
    const [isOpen, setIsOpen] = useState(false);
    const [state, dispatch, isPending] = useActionState(createSchedule, undefined);
    // const router = useRouter(); // No longer needed

    // Close on success
    useEffect(() => {
        if (state?.message?.includes('Success') || state?.message === 'Created') {
            setIsOpen(false);
        }
    }, [state]);

    // Handle Form Submit wrapper to close on success if action doesn't redirect
    // Actually action redirects, so it will unmount this component. 
    // But if we want to stay on dashboard, we might want to modify action? 
    // For now, let's rely on the action behavior. If it redirects to /dashboard, it just refreshes.

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition shadow font-medium flex items-center h-full"
            >
                <span className="text-xl mr-2">+</span> Nuevo
            </button>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-lg relative max-h-[90vh] overflow-y-auto">
                <button
                    onClick={() => setIsOpen(false)}
                    className="absolute top-4 right-4 text-gray-400 hover:text-black transition"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
                <h2 className="text-xl font-bold mb-6 text-black">Nueva Solicitud</h2>

                <form action={dispatch} className="space-y-4">
                    {/* Requestor Name */}
                    <div>
                        <label htmlFor="requestorName" className="block text-sm font-medium text-black mb-1">¿Quién lo solicitó?</label>
                        <input
                            id="requestorName"
                            name="requestorName"
                            type="text"
                            required
                            placeholder="e.g. Ronald Moreira"
                            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600 text-black"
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
                            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600 text-black"
                        />
                        {state?.errors?.title && <p className="text-sm text-red-600 mt-1">{state.errors.title}</p>}
                    </div>

                    {/* Case Count */}
                    <div>
                        <label htmlFor="caseCount" className="block text-sm font-medium text-black mb-1">Nº de casos</label>
                        <input
                            id="caseCount"
                            name="caseCount"
                            type="text"
                            defaultValue="1"
                            required
                            placeholder="e.g. 1"
                            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600 text-black"
                        />
                        {state?.errors?.caseCount && <p className="text-sm text-red-600 mt-1">{state.errors.caseCount}</p>}
                    </div>

                    {/* Dates Container */}
                    <div className="grid grid-cols-2 gap-4">
                        {/* Start Time */}
                        <div>
                            <label htmlFor="startTime" className="block text-sm font-medium text-black mb-1">Fecha inicio</label>
                            <input
                                id="startTime"
                                name="startTime"
                                type="datetime-local"
                                defaultValue={new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600 text-black"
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
                                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600 text-black"
                            />
                            {state?.errors?.endTime && <p className="text-sm text-red-600 mt-1">{state.errors.endTime}</p>}
                        </div>
                    </div>

                    {state?.message && <p className={`text-sm text-center font-medium ${state.message.includes('Success') ? 'text-green-600' : 'text-red-600'}`}>{state.message}</p>}

                    <div className="flex justify-end gap-3 mt-6">
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="px-4 py-2 text-gray-700 bg-gray-200 rounded hover:bg-gray-300"
                            disabled={isPending}
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 text-white bg-blue-600 rounded hover:bg-blue-700"
                            disabled={isPending}
                        >
                            {isPending ? 'Guardando...' : 'Crear Solicitud'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

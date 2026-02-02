
'use client';

import { useState, useTransition } from 'react';
import { updateSchedule } from '@/app/lib/actions';

// We'll pass the whole schedule object
export default function EditScheduleModal({ schedule }: { schedule: any }) {
    const [isOpen, setIsOpen] = useState(false);
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    // Helper to get user-friendly error message
    const getFriendlyErrorMessage = (message: string): string => {
        if (message.includes('Unauthorized') || message.includes('pending')) {
            return '⚠️ Para editar los detalles de una tarea terminada o cancelada, primero cambia el estado a "Pendiente".';
        }
        if (message.includes('not found')) {
            return '❌ La tarea no fue encontrada. Es posible que haya sido eliminada.';
        }
        if (message.includes('Not authenticated')) {
            return '🔒 Tu sesión ha expirado. Por favor, inicia sesión nuevamente.';
        }
        if (message.includes('Database Error')) {
            return '❌ Error de conexión. Por favor, intenta nuevamente en unos segundos.';
        }
        return '❌ Ocurrió un error al actualizar. Por favor, intenta nuevamente.';
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="text-gray-500 hover:text-black transition"
            >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                </svg>
            </button>
        );
    }

    // Helper to format date for datetime-local input
    // Converts UTC date to local time for display
    const formatDate = (date: Date | string) => {
        const d = new Date(date);
        // Use local time methods to get the correct local time
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    const handleSubmit = (formData: FormData) => {
        setError(null);
        startTransition(async () => {
            const result = await updateSchedule(null, formData);
            if (result?.message?.includes('Success')) {
                setIsOpen(false);
            } else {
                const friendlyMessage = getFriendlyErrorMessage(result?.message || '');
                setError(friendlyMessage);
            }
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg relative">
                <button
                    onClick={() => setIsOpen(false)}
                    className="absolute top-4 right-4 text-gray-400 hover:text-black transition"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
                <h2 className="text-xl font-bold mb-6 text-black">Editar Solicitud</h2>

                {/* Error Alert */}
                {error && (
                    <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
                        <div className="flex-1 text-amber-800 text-sm">
                            {error}
                        </div>
                        <button
                            onClick={() => setError(null)}
                            className="text-amber-600 hover:text-amber-800"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                )}

                <form action={handleSubmit} className="space-y-4">
                    <input type="hidden" name="id" value={schedule.id} />

                    {/* Requestor Name */}
                    <div>
                        <label className="block text-sm font-medium text-black">¿Quién lo solicitó?</label>
                        <input
                            name="requestorName"
                            type="text"
                            defaultValue={schedule.requestorName || schedule.user?.name || schedule.user?.email || ''}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded text-black"
                        />
                    </div>

                    {/* Title */}
                    <div>
                        <label className="block text-sm font-medium text-black">Proceso</label>
                        <input
                            name="title"
                            type="text"
                            defaultValue={schedule.title}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded text-black"
                        />
                    </div>

                    {/* Case Count */}
                    <div>
                        <label className="block text-sm font-medium text-black">Nº de casos</label>
                        <input
                            name="caseCount"
                            type="text"
                            defaultValue={schedule.caseCount}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded text-black"
                        />
                    </div>

                    {/* Start Time */}
                    <div>
                        <label className="block text-sm font-medium text-black">Fecha inicio</label>
                        <input
                            name="startTime"
                            type="datetime-local"
                            defaultValue={formatDate(schedule.startTime)}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded text-black"
                        />
                    </div>

                    {/* End Time */}
                    <div>
                        <label className="block text-sm font-medium text-black">Fecha fin</label>
                        <input
                            name="endTime"
                            type="datetime-local"
                            defaultValue={formatDate(schedule.endTime)}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded text-black"
                        />
                    </div>

                    {/* Hidden UserId since we use requestorName mainly now, but keep relation if present */}
                    <input type="hidden" name="userId" value={schedule.userId || ''} />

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
                            {isPending ? 'Guardando...' : 'Guardar Cambios'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

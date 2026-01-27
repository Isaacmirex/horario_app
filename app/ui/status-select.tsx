
'use client';

import { useTransition } from 'react';
import { updateStatus } from '@/app/lib/actions';

export default function StatusSelect({ id, currentStatus }: { id: string, currentStatus: string }) {
    const [isPending, startTransition] = useTransition();

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newStatus = e.target.value;
        startTransition(async () => {
            await updateStatus(id, newStatus);
        });
    };

    return (
        <select
            value={currentStatus}
            onChange={handleChange}
            disabled={isPending}
            className={`px-2 py-1 text-xs font-semibold rounded-full border-none focus:ring-2 focus:ring-offset-2 cursor-pointer
                ${currentStatus === 'Terminado' ? 'bg-green-100 text-green-800 focus:ring-green-500' :
                    currentStatus === 'Pendiente' ? 'bg-yellow-100 text-yellow-800 focus:ring-yellow-500' :
                        'bg-gray-100 text-gray-800 focus:ring-gray-500'}`}
        >
            <option value="Pendiente">Pendiente</option>
            <option value="Terminado">Terminado</option>
            <option value="Cancelado">Cancelado</option>
        </select>
    );
}

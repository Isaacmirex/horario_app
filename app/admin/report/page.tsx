
import { getReportData } from '@/app/lib/actions';
import { auth } from '@/auth';
import PrintButton from '@/app/ui/print-button';

export default async function ReportPage({
    searchParams,
}: {
    searchParams: { start?: string; end?: string };
}) {
    // Await searchParams before destructuring
    const { start, end } = await Promise.resolve(searchParams);

    if (!start || !end) {
        return <div className="p-10 text-center">Fechas invalidas. Seleccione un rango.</div>;
    }

    const schedules = await getReportData(start, end);

    return (
        <div className="p-8 bg-white min-h-screen text-black print:p-0 print-modal">
            <div className="mb-6 flex justify-between items-center print:hidden">
                <h1 className="text-2xl font-bold">Vista Previa de Reporte</h1>
                <PrintButton />
            </div>

            <div className="mb-4 border-b pb-4">
                <h2 className="text-xl font-bold">Reporte de Horarios</h2>
                <p>Desde: {new Date(start).toLocaleDateString()} - Hasta: {new Date(end).toLocaleDateString()}</p>
            </div>

            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="border-b-2 border-black">
                        <th className="py-2">Solicitante</th>
                        <th className="py-2">Proceso</th>
                        <th className="py-2">No. Casos</th>
                        <th className="py-2">Inicio</th>
                        <th className="py-2">Fin</th>
                        <th className="py-2">Estado</th>
                    </tr>
                </thead>
                <tbody>
                    {schedules.map((schedule: any) => (
                        <tr key={schedule.id} className="border-b border-gray-200">
                            <td className="py-2">{schedule.requestorName || schedule.user?.name || schedule.user?.email || 'N/A'}</td>
                            <td className="py-2">{schedule.title}</td>
                            <td className="py-2">{schedule.caseCount}</td>
                            {/* Display dates in local string? Server renders in UTC usually. 
                                 Ideally client side rendering handles local time properly. 
                                 But for print, maybe UTC is acceptable or we try to format? 
                                 Let's stick to simple formatting. */}
                            <td className="py-2">{new Date(schedule.startTime).toLocaleString()}</td>
                            <td className="py-2">{new Date(schedule.endTime).toLocaleString()}</td>
                            <td className="py-2">{schedule.status}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <script dangerouslySetInnerHTML={{
                __html: `
                // Auto-print option?
                // window.print();
            `}} />
        </div>
    );
}

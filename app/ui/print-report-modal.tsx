'use client';

import { useState, useEffect } from 'react';
import { getReportData } from '@/app/lib/actions';

export default function PrintReportModal() {
    const [isOpen, setIsOpen] = useState(false);

    // Helpers for defaults
    const getFirstDayOfMonth = () => {
        const date = new Date();
        const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
        const offset = firstDay.getTimezoneOffset() * 60000;
        return new Date(firstDay.getTime() - offset).toISOString().split('T')[0];
    };

    const getLastDayOfMonth = () => {
        const date = new Date();
        const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);
        const offset = lastDay.getTimezoneOffset() * 60000;
        return new Date(lastDay.getTime() - offset).toISOString().split('T')[0];
    };

    const [startDate, setStartDate] = useState(getFirstDayOfMonth());
    const [endDate, setEndDate] = useState(getLastDayOfMonth());
    const [isExporting, setIsExporting] = useState(false);

    // Data state
    const [data, setData] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    // Fetch data whenever dates change or modal opens
    useEffect(() => {
        if (isOpen) {
            fetchData();
        }
    }, [isOpen, startDate, endDate]);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            // Use UTC dates directly to avoid timezone issues
            // startDate and endDate are in YYYY-MM-DD format
            const startUTC = startDate + 'T00:00:00.000Z';
            const endUTC = endDate + 'T23:59:59.999Z';

            const result = await getReportData(startUTC, endUTC);
            setData(result);
        } catch (error) {
            console.error("Failed to fetch report data", error);
        } finally {
            setIsLoading(false);
        }
    };

    const formatDateOnly = (isoString: string) => {
        if (!isoString) return 'N/A';
        const date = new Date(isoString);
        return date.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    };

    const handlePrint = () => {
        if (data.length === 0) {
            alert('No hay datos para imprimir');
            return;
        }

        // Get month name in Spanish
        const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
            'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        const startDateObj = new Date(startDate + 'T00:00:00');
        const monthName = monthNames[startDateObj.getMonth()];
        const year = startDateObj.getFullYear();

        // Group data by week
        const getWeekNumber = (dateStr: string) => {
            const date = new Date(dateStr);
            const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
            const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
            return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
        };

        const dataByWeek: { [key: number]: any[] } = {};
        data.forEach((item: any) => {
            const weekNum = getWeekNumber(item.startTime);
            if (!dataByWeek[weekNum]) {
                dataByWeek[weekNum] = [];
            }
            dataByWeek[weekNum].push(item);
        });

        // Build table rows HTML
        let tableRowsHtml = '';
        Object.keys(dataByWeek).sort((a, b) => Number(a) - Number(b)).forEach((weekKey) => {
            const weekNum = Number(weekKey);
            // Week header row
            tableRowsHtml += `
                <tr>
                    <td colspan="6" style="background: #f8f8f8; font-weight: bold; padding: 8px; border: 1px solid #000;">
                        Semana ${weekNum}
                    </td>
                </tr>
            `;
            // Data rows for this week
            dataByWeek[weekNum].forEach((item: any) => {
                tableRowsHtml += `
                    <tr>
                        <td style="border: 1px solid #000; padding: 8px; vertical-align: top;">
                            ${item.requestorName || item.user?.name || item.user?.email || 'N/A'}
                        </td>
                        <td style="border: 1px solid #000; padding: 8px; vertical-align: top;">
                            ${item.title}
                        </td>
                        <td style="border: 1px solid #000; padding: 8px; text-align: center; vertical-align: top;">
                            ${item.caseCount}
                        </td>
                        <td style="border: 1px solid #000; padding: 8px; text-align: center; vertical-align: top;">
                            ${formatDateOnly(item.startTime)}
                        </td>
                        <td style="border: 1px solid #000; padding: 8px; text-align: center; vertical-align: top;">
                            ${formatDateOnly(item.endTime)}
                        </td>
                        <td style="border: 1px solid #000; padding: 8px; text-align: center; vertical-align: top;">
                            ${item.status}
                        </td>
                    </tr>
                `;
            });
        });

        // Create print window
        const printWindow = window.open('', '_blank', 'width=900,height=700');
        if (!printWindow) {
            alert('No se pudo abrir la ventana de impresión. Verifica que tu navegador permite popups.');
            return;
        }

        const today = new Date();
        const generatedDate = `${today.getDate()}/${today.getMonth() + 1}/${today.getFullYear()}`;
        const generatedTime = today.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Reporte - ${monthName} ${year}</title>
                <style>
                    * { box-sizing: border-box; margin: 0; padding: 0; }
                    body { 
                        font-family: Arial, sans-serif; 
                        padding: 40px; 
                        color: #000;
                        background: #fff;
                        font-size: 12px;
                    }
                    .header {
                        display: flex;
                        justify-content: space-between;
                        align-items: flex-start;
                        margin-bottom: 10px;
                        font-size: 10px;
                        color: #666;
                    }
                    .header-left { text-align: left; }
                    .header-center { text-align: center; font-weight: bold; }
                    .header-right { text-align: right; }
                    h1 { 
                        text-align: center;
                        font-size: 24px; 
                        font-weight: bold;
                        margin: 30px 0 20px 0;
                    }
                    .meta {
                        display: flex;
                        justify-content: space-between;
                        margin-bottom: 30px;
                        font-size: 12px;
                    }
                    table { 
                        width: 100%; 
                        border-collapse: collapse; 
                        margin-top: 10px;
                    }
                    th { 
                        background-color: #fff; 
                        font-weight: bold;
                        text-transform: uppercase;
                        font-size: 11px;
                        padding: 10px 8px;
                        border: 1px solid #000;
                        text-align: center;
                    }
                    td {
                        font-size: 11px;
                    }
                    @media print {
                        body { padding: 20px; }
                        @page { margin: 1cm; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <div class="header-left">${generatedDate}, ${generatedTime}</div>
                    <div class="header-center">Horario App</div>
                    <div class="header-right"></div>
                </div>
                
                <h1>Reporte - ${monthName} ${year}</h1>
                
                <div class="meta">
                    <div><strong>Autor:</strong> Isaac Romero</div>
                    <div><strong>Generado:</strong> ${generatedDate}</div>
                </div>
                
                <table>
                    <thead>
                        <tr>
                            <th style="width: 15%;">¿QUIÉN LO SOLICITÓ?</th>
                            <th style="width: 20%;">PROCESO</th>
                            <th style="width: 20%;">Nº DE CASOS</th>
                            <th style="width: 15%;">FECHA INICIO</th>
                            <th style="width: 15%;">FECHA FIN</th>
                            <th style="width: 15%;">ESTADO</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRowsHtml}
                    </tbody>
                </table>
            </body>
            </html>
        `);
        printWindow.document.close();

        // Wait for content to load, then print
        setTimeout(() => {
            printWindow.focus();
            printWindow.print();
        }, 300);
    };

    const handleExport = async () => {
        setIsExporting(true);
        try {
            // Use UTC dates directly to avoid timezone issues
            const startUTC = startDate + 'T00:00:00.000Z';
            const endUTC = endDate + 'T23:59:59.999Z';
            const exportData = await getReportData(startUTC, endUTC);

            const headers = ["ID", "Solicitante", "Proceso", "No. Casos", "Fecha Inicio", "Fecha Fin", "Estado"];
            const rows = exportData.map((item: any) => [
                item.id,
                item.requestorName || item.user?.name || item.user?.email || 'N/A',
                item.title,
                item.caseCount,
                formatDateOnly(item.startTime),
                formatDateOnly(item.endTime),
                item.status
            ]);

            const csvContent = [
                headers.join(","),
                ...rows.map((e: any[]) => e.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(","))
            ].join("\n");

            const bom = "\uFEFF";
            const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.setAttribute("href", url);
            link.setAttribute("download", `reporte_${startDate}_${endDate}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error("Export failed", error);
            alert("Error al exportar datos");
        } finally {
            setIsExporting(false);
        }
    };

    // If closed, show button
    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition shadow font-medium flex items-center gap-2 print:hidden"
            >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75v-4.125c0-.621-.504-1.125-1.125-1.125H5.375c-.621 0-1.125.504-1.125 1.125v4.125c0 .621.504 1.125 1.125 1.125h1.091M7.5 4.875c0-.621.504-1.125 1.125-1.125h6.75c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-6.75A1.125 1.125 0 0 1 7.5 9.375v-4.5Zm3.375 7.75h.008v.008h-.008v-.008Zm0-2.25h.008v.008h-.008v-.008Zm0 5.625h.008v.008h-.008v-.008Zm0-2.25h.008v.008h-.008v-.008Zm2.25-5.625h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008v-.008Z" />
                </svg>
                Imprimir Reporte
            </button>
        );
    }

    // Modal View
    return (
        <div className="fixed inset-0 z-[100] bg-white overflow-auto print-modal">
            <div className="p-8 max-w-6xl mx-auto print:p-0 print:max-w-none">

                {/* Header / Controls (Hidden on Print) */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 no-print gap-4">
                    <h2 className="text-2xl font-bold text-black text-nowrap">Vista Previa</h2>

                    <div className="flex flex-wrap items-center gap-4 bg-gray-50 p-3 rounded-lg border w-full md:w-auto">
                        <div className="flex items-center gap-2">
                            <label className="text-sm font-medium text-gray-700">Desde:</label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="border-gray-300 rounded-md shadow-sm focus:ring-black focus:border-black text-black text-sm px-2 py-1"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <label className="text-sm font-medium text-gray-700">Hasta:</label>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="border-gray-300 rounded-md shadow-sm focus:ring-black focus:border-black text-black text-sm px-2 py-1"
                            />
                        </div>
                    </div>

                    <div className="flex gap-2 w-full md:w-auto">
                        <button
                            onClick={handlePrint}
                            className="bg-black text-white px-4 py-2 rounded shadow hover:bg-gray-800 flex items-center gap-2 text-sm"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                            Imprimir
                        </button>
                        <button
                            onClick={handleExport}
                            disabled={isExporting}
                            className="bg-green-600 text-white px-4 py-2 rounded shadow hover:bg-green-700 flex items-center gap-2 text-sm disabled:opacity-50"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                            {isExporting ? '...' : 'Excel'}
                        </button>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="bg-gray-200 text-gray-800 px-4 py-2 rounded shadow hover:bg-gray-300 text-sm"
                        >
                            Cerrar
                        </button>
                    </div>
                </div>

                {/* Printable Content - This is what gets printed */}
                <div id="printable-content">
                    <div className="mb-4 border-b pb-4">
                        <h2 className="text-xl font-bold text-black uppercase tracking-wider">Reporte de Horarios</h2>
                        <p className="text-gray-600 text-sm mt-1">
                            Periodo: {new Date(startDate + 'T00:00:00').toLocaleDateString()} - {new Date(endDate + 'T00:00:00').toLocaleDateString()}
                        </p>
                    </div>

                    {isLoading ? (
                        <div className="py-20 text-center text-gray-500">Cargando datos...</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-black text-sm">
                                <thead>
                                    <tr className="border-b-2 border-black">
                                        <th className="py-2 font-bold">Solicitante</th>
                                        <th className="py-2 font-bold">Proceso</th>
                                        <th className="py-2 font-bold">No. Casos</th>
                                        <th className="py-2 font-bold">Inicio</th>
                                        <th className="py-2 font-bold">Fin</th>
                                        <th className="py-2 font-bold">Estado</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="py-12 text-center text-gray-500 italic border-b">
                                                No se encontraron registros en este periodo.
                                            </td>
                                        </tr>
                                    ) : (
                                        data.map((schedule: any) => (
                                            <tr key={schedule.id} className="border-b border-gray-200 hover:bg-gray-50 print:hover:bg-transparent">
                                                <td className="py-3 pr-4">{schedule.requestorName || schedule.user?.name || schedule.user?.email || 'N/A'}</td>
                                                <td className="py-3 pr-4">{schedule.title}</td>
                                                <td className="py-3 pr-4">{schedule.caseCount}</td>
                                                <td className="py-3 pr-4 whitespace-nowrap">{formatDateOnly(schedule.startTime)}</td>
                                                <td className="py-3 pr-4 whitespace-nowrap">{formatDateOnly(schedule.endTime)}</td>
                                                <td className="py-3">
                                                    <span className={`px-2 py-1 rounded text-xs font-medium border
                                                    ${schedule.status === 'Aprobado' ? 'bg-green-100 text-green-800 border-green-200 print:border-black print:bg-transparent print:text-black' : ''}
                                                    ${schedule.status === 'Rechazado' ? 'bg-red-100 text-red-800 border-red-200 print:border-black print:bg-transparent print:text-black' : ''}
                                                    ${schedule.status === 'Pendiente' ? 'bg-yellow-100 text-yellow-800 border-yellow-200 print:border-black print:bg-transparent print:text-black' : ''}
                                                `}>
                                                        {schedule.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                            <div className="mt-8 pt-4 border-t text-right text-xs text-gray-500 hidden print:block">
                                Generado el {new Date().toLocaleString()}
                            </div>
                        </div>
                    )}
                </div> {/* End of printable-content */}
            </div> {/* End of inner container */}
        </div>
    );
}

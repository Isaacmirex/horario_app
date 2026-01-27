
'use client';

export default function PrintButton() {
    return (
        <button
            className="bg-black text-white px-4 py-2 rounded shadow hover:bg-gray-800"
            onClick={() => window.print()}
        >
            Imprimir Ahora (Ctrl+P)
        </button>
    );
}

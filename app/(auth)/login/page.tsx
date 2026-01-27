'use client';
// Using client component wrapper around server action for feedback
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { authenticate } from '@/app/lib/actions';
import Link from 'next/link';

// NOTE: in React 19, useFormState is renamed to useActionState

function LoginButton() {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            className="w-full px-4 py-3 text-white bg-black rounded-lg hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 transition duration-200 font-medium disabled:opacity-50"
        >
            {pending ? 'Logging in...' : 'Log In'}
        </button>
    );
}

export default function LoginPage() {
    const [errorMessage, dispatch] = useActionState(authenticate, undefined);

    return (
        <div className="flex items-center justify-center min-h-screen bg-white">
            <div className="w-full max-w-md p-10 space-y-8">
                <div className="text-center">
                    <h2 className="text-3xl font-bold tracking-tight text-gray-900">Bienvenido</h2>
                    <p className="mt-2 text-sm text-gray-600">Por favor inicia sesión en tu cuenta</p>
                </div>
                <form action={dispatch} className="space-y-6">
                    <div className="space-y-2">
                        <label htmlFor="email" className="block text-sm font-medium text-gray-900">Correo Electrónico</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            required
                            placeholder="nombre@ejemplo.com"
                            className="w-full px-4 py-3 text-black border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition duration-200 bg-gray-50 hover:bg-white"
                        />
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="password" className="block text-sm font-medium text-gray-900">Contraseña</label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            required
                            minLength={6}
                            placeholder="••••••••"
                            className="w-full px-4 py-3 text-black border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition duration-200 bg-gray-50 hover:bg-white"
                        />
                    </div>
                    {errorMessage && (
                        <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg text-center">{errorMessage}</div>
                    )}
                    <button
                        type="submit"
                        className="w-full px-4 py-3 text-white bg-black rounded-lg hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 transition duration-200 font-medium"
                    >
                        Iniciar Sesión
                    </button>
                    {/* Note: Standard LoginButton component inside form if using pending state */}
                </form>
                <div className="text-sm text-center text-gray-600">
                    ¿No tienes una cuenta? <Link href="/register" className="font-medium text-black hover:underline">Regístrate</Link>
                </div>
            </div>
        </div>
    );
}

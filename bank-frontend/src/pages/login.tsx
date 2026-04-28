import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authApi } from '../api/rest/auth'

function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const navigate = useNavigate()

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError('')

        if (!email || !password) {
            setError('Completa correo y contrasena.')
            return
        }

        if (!email.includes('@')) {
            setError('Ingresa un correo valido.')
            return
        }

        setIsLoading(true)

        try {
            const response = await authApi.login({
                username: email,
                password,
            })

            const role = String(
                response?.role
                ?? response?.rol
                ?? response?.user?.role
                ?? response?.user?.rol
                ?? (email.toLowerCase().includes('admin') ? 'admin' : 'user'),
            )

            const fullName = String(
                response?.name
                ?? response?.fullName
                ?? response?.user?.name
                ?? response?.user?.fullName
                ?? (role.toLowerCase() === 'admin' ? 'Admin Admin' : 'Usuario'),
            )

            localStorage.setItem('auth.role', role)
            localStorage.setItem('auth.name', fullName)
            navigate('/home')
        } catch (apiError: any) {
            setError(apiError?.message || apiError?.error || 'No se pudo iniciar sesion.')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
            <section className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-md">
                <h1 className="mb-1 text-2xl font-semibold text-slate-900">Iniciar sesion</h1>
                <p className="mb-6 text-sm text-slate-500">Accede a tu cuenta bancaria</p>

                <form className="space-y-4" onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
                            Correo
                        </label>
                        <input
                            id="email"
                            type="email"
                            autoComplete="email"
                            placeholder="tu@correo.com"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-800 outline-none ring-blue-500 transition focus:ring-2"
                        />
                    </div>

                    <div>
                        <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700">
                            Contrasena
                        </label>
                        <input
                            id="password"
                            type="password"
                            autoComplete="current-password"
                            placeholder="********"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-800 outline-none ring-blue-500 transition focus:ring-2"
                        />
                    </div>

                    {error ? <p className="text-sm text-red-600">{error}</p> : null}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full rounded-md bg-blue-700 px-4 py-2 font-medium text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-400"
                    >
                        {isLoading ? 'Entrando...' : 'Entrar'}
                    </button>

                    <p className="text-center text-xs text-slate-500">Usa tus credenciales registradas.</p>
                </form>
            </section>
        </main>
    )
}

export default Login
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { loansApi } from '../api/rest/loans'
import { authApi } from '../api/rest/auth'

type LoanItem = {
  id?: number
  userEmail?: string
  amount: number
  status: string
}

function Home() {
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState('')
  const [loans, setLoans] = useState<LoanItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const role = (localStorage.getItem('auth.role') || 'user').toLowerCase()
  const isAdmin = role === 'admin'
  const adminName = localStorage.getItem('auth.name') || 'Admin Admin'

  const normalizeLoans = (apiResponse: any): LoanItem[] => {
    const rawLoans = Array.isArray(apiResponse)
      ? apiResponse
      : Array.isArray(apiResponse?.loans)
        ? apiResponse.loans
        : Array.isArray(apiResponse?.data)
          ? apiResponse.data
          : []

    return rawLoans.map((loan: any) => ({
      id: Number(loan?.id ?? loan?.loanId ?? loan?.loan_id ?? 0) || undefined,
      userEmail: String(loan?.userEmail ?? loan?.email ?? loan?.user?.email ?? 'usuario@test.com'),
      amount: Number(loan?.amount ?? loan?.monto ?? loan?.loanAmount ?? 0),
      status: String(loan?.status ?? loan?.state ?? 'pendiente'),
    }))
  }

  const loadLoans = async () => {
    setIsLoading(true)
    setError('')
    try {
      const response = await loansApi.list()
      const normalized = normalizeLoans(response)
      if (normalized.length > 0) {
        setLoans(normalized)
      } else if (isAdmin) {
        // Fallback visual seed so admin interface can be reviewed without backend data.
        setLoans([
          { id: 1, userEmail: 'usuario@test.com', amount: 1000, status: 'pendiente' },
          { id: 2, userEmail: 'usuario@test.com', amount: 2000, status: 'aprobado' },
        ])
      } else {
        setLoans([])
      }
    } catch (apiError: any) {
      setError(apiError?.message || apiError?.error || 'No se pudieron cargar los prestamos.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadLoans()
  }, [])

  const handleRequestLoan = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    const parsedAmount = Number(amount)
    if (!parsedAmount || parsedAmount <= 0) {
      setError('Ingresa un monto valido.')
      return
    }

    if (!date) {
      setError('Ingresa una fecha para el prestamo.')
      return
    }

    setIsSubmitting(true)
    try {
      await loansApi.register({
        amount: parsedAmount,
        date,
      })

      setAmount('')
      setDate('')
      await loadLoans()
    } catch (apiError: any) {
      setError(apiError?.message || apiError?.error || 'No se pudo solicitar el prestamo.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const updateLoanStatus = async (loanId: number | undefined, status: 'aprobado' | 'rechazado') => {
    setError('')
    try {
      if (loanId && status === 'aprobado') {
        await loansApi.approve(loanId)
      } else if (loanId && status === 'rechazado') {
        await loansApi.reject(loanId)
      }

      setLoans((current) =>
        current.map((loan) => (loan.id === loanId ? { ...loan, status } : loan)),
      )
    } catch (apiError: any) {
      setError(apiError?.message || apiError?.error || 'No se pudo actualizar el prestamo.')
    }
  }

  const handleLogout = async () => {
    try {
      await authApi.logout()
    } catch {
      localStorage.removeItem('auth.role')
      localStorage.removeItem('auth.name')
      window.location.href = '/login'
    }
  }

  if (isAdmin) {
    return (
      <main className="min-h-screen bg-slate-100 px-4 py-3">
        <div className="mx-auto w-full max-w-4xl">
          <header className="mb-5 flex items-center justify-between">
            <h1 className="text-4xl font-bold text-slate-900">Hola, {adminName}</h1>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-md bg-slate-900 px-6 py-3 text-xl font-semibold text-white hover:bg-slate-800"
            >
              Cerrar Sesion
            </button>
          </header>

          <section className="rounded-xl border border-slate-300 bg-slate-100 p-8">
            <h2 className="text-4xl font-bold text-slate-900">Gestionar Solicitudes de Prestamos</h2>

            <div className="mt-8 space-y-4">
              {loans.map((loan, index) => (
                <article key={`${loan.id ?? index}-${loan.amount}`} className="border border-slate-300 bg-slate-100 p-4">
                  <p className="text-2xl font-medium text-slate-800">
                    Usuario: {loan.userEmail || 'usuario@test.com'} - Monto: ${loan.amount} - Estado: {loan.status}
                  </p>

                  {loan.status === 'pendiente' ? (
                    <div className="mt-3 flex gap-3">
                      <button
                        type="button"
                        onClick={() => void updateLoanStatus(loan.id, 'aprobado')}
                        className="rounded-md bg-slate-900 px-6 py-2 text-xl font-semibold text-white hover:bg-slate-800"
                      >
                        Aprobar
                      </button>
                      <button
                        type="button"
                        onClick={() => void updateLoanStatus(loan.id, 'rechazado')}
                        className="rounded-md bg-red-500 px-6 py-2 text-xl font-semibold text-white hover:bg-red-600"
                      >
                        Rechazar
                      </button>
                    </div>
                  ) : null}
                </article>
              ))}

              {loans.length === 0 ? (
                <article className="border border-slate-300 bg-slate-100 p-4 text-slate-600">
                  No hay solicitudes por gestionar.
                </article>
              ) : null}
            </div>

            {error ? <p className="mt-4 text-sm font-medium text-red-600">{error}</p> : null}
          </section>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-100 px-3 py-4 sm:px-4">
      <div className="mx-auto w-full max-w-md space-y-4">
        <div className="rounded-md bg-slate-200 p-1">
          <div className="w-28 rounded-md bg-slate-100 px-3 py-1 text-center text-sm font-semibold text-slate-700">
            Prestamos
          </div>
        </div>

        <section className="rounded-lg border border-slate-300 bg-slate-100 p-5">
          <h1 className="text-2xl font-bold text-slate-900">Solicitar Prestamo</h1>
          <p className="mt-1 text-sm text-slate-500">Ingrese el monto que desea solicitar</p>

          <form className="mt-8 space-y-4" onSubmit={handleRequestLoan}>
            <div>
              <label htmlFor="loanAmount" className="mb-2 block text-sm font-semibold text-slate-700">
                Monto
              </label>
              <input
                id="loanAmount"
                type="number"
                min="1"
                placeholder="Monto"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none ring-slate-300 focus:ring-2"
              />
              <label htmlFor="loanDate" className="mb-2 block text-sm font-semibold text-slate-700">
                Fecha
              </label>
              <input
                id="loanDate"
                type="date"
                placeholder="Fecha"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none ring-slate-300 focus:ring-2"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              {isSubmitting ? 'Solicitando...' : 'Solicitar'}
            </button>

            {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}
          </form>
        </section>

        <section className="rounded-lg border border-slate-300 bg-slate-100 p-5">
          <h2 className="text-2xl font-bold text-slate-900">Mis Prestamos</h2>

          {isLoading ? (
            <p className="mt-5 text-sm text-slate-600">Cargando prestamos...</p>
          ) : (
            <ul className="mt-5 space-y-2 text-lg font-medium text-slate-700">
              {loans.map((loan, index) => (
                <li key={`${loan.amount}-${index}`}>
                  Monto: ${loan.amount} - Estado: {loan.status}
                </li>
              ))}
              {loans.length === 0 ? <li>No tienes prestamos registrados.</li> : null}
            </ul>
          )}
        </section>

        <Link
          to="/"
          className="inline-block text-sm font-semibold text-slate-600 underline underline-offset-2"
        >
          Volver al login
        </Link>
      </div>
    </main>
  )
}

export default Home
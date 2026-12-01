
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Wallet,
  ChartNoAxesCombined,
  Target,
  Eye,
  EyeOff,
  ArrowRight,
} from 'lucide-react'

import { useAuth } from '../../contexts/AuthContext'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'

function WelcomePage() {
  const navigate = useNavigate()
  const { signIn, signUp } = useAuth()

  const [mode, setMode] = useState('login')
  const [showPassword, setShowPassword] = useState(false)

  const [form, setForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  })

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const isRegister = mode === 'register'

  function handleChange(event) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))

    setError('')
    setSuccess('')
  }

  function changeMode(nextMode) {
    setMode(nextMode)
    setError('')
    setSuccess('')
    setShowPassword(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (isRegister && form.password !== form.confirmPassword) {
      setError('Las contraseñas no coinciden.')
      return
    }

    if (form.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.')
      return
    }

    setLoading(true)

    try {
      if (isRegister) {
        const data = await signUp(form.email, form.password)

        if (data.session) {
          navigate('/', { replace: true })
        } else {
          setSuccess(
            'Tu cuenta fue creada. Revisa tu correo para continuar.'
          )
        }
      } else {
        await signIn(form.email, form.password)
        navigate('/', { replace: true })
      }
    } catch (err) {
      setError(
        err.message || 'Ocurrió un error. Inténtalo nuevamente.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-neutral-50 lg:grid lg:grid-cols-2">

      {/* Panel de bienvenida */}
      <section className="
        relative flex flex-col justify-between
        overflow-hidden bg-primary-700
        px-6 py-8 text-white
        sm:px-12 sm:py-10
        lg:min-h-screen lg:px-16 lg:py-12
      ">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/5" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-white/5" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
            <Wallet size={25} />
          </div>

          <span className="text-xl font-bold tracking-tight">
            My Finance
          </span>
        </div>

        <div className="relative z-10 mx-auto my-12 max-w-xl lg:my-auto lg:py-16">
          <span className="
            inline-flex items-center rounded-full
            border border-white/20 bg-white/10
            px-4 py-2 text-xs font-medium tracking-wide
          ">
            TU ESPACIO FINANCIERO PERSONAL
          </span>

          <h1 className="
            mt-7 text-4xl font-bold leading-tight
            tracking-tight sm:text-5xl
          ">
            Tus finanzas,
            <br />
            bajo control.
          </h1>

          <p className="mt-6 max-w-md text-base leading-7 text-primary-100">
            Organiza tus cuentas, controla tus gastos y construye
            tus metas financieras desde un solo lugar.
          </p>

          <div className="mt-12 space-y-7">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-white/10 p-3">
                <ChartNoAxesCombined size={23} />
              </div>

              <div>
                <h3 className="font-semibold">
                  Control financiero
                </h3>
                <p className="mt-1 text-sm text-primary-100">
                  Visualiza tus ingresos y gastos.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-white/10 p-3">
                <Target size={23} />
              </div>

              <div>
                <h3 className="font-semibold">
                  Metas y ahorros
                </h3>
                <p className="mt-1 text-sm text-primary-100">
                  Planifica y alcanza tus objetivos.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-primary-200">
          My Finance · Finanzas personales
        </p>
      </section>

      {/* Panel de autenticación */}
      <section className="
        flex min-h-[600px] items-center justify-center
        px-6 py-12 sm:px-12
        lg:min-h-screen
      ">
        <div className="w-full max-w-md">

          <div className="mb-8">
            <h2 className="text-3xl font-bold tracking-tight text-neutral-900">
              {isRegister ? 'Crea tu cuenta' : 'Bienvenida de nuevo'}
            </h2>

            <p className="mt-2 text-sm text-neutral-500">
              {isRegister
                ? 'Comienza a organizar tus finanzas personales.'
                : 'Ingresa a tu cuenta para continuar.'}
            </p>
          </div>

          <div className="
            mb-8 grid grid-cols-2 rounded-xl
            bg-neutral-100 p-1
          ">
            <button
              type="button"
              onClick={() => changeMode('login')}
              className={`
                rounded-lg px-3 py-2.5 text-sm font-semibold
                transition
                ${!isRegister
                  ? 'bg-white text-primary-700 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-800'}
              `}
            >
              Iniciar sesión
            </button>

            <button
              type="button"
              onClick={() => changeMode('register')}
              className={`
                rounded-lg px-3 py-2.5 text-sm font-semibold
                transition
                ${isRegister
                  ? 'bg-white text-primary-700 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-800'}
              `}
            >
              Crear cuenta
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            <Input
              label="Correo electrónico"
              name="email"
              type="email"
              placeholder="tu@correo.com"
              value={form.email}
              onChange={handleChange}
              required
              disabled={loading}
            />

            <div className="relative">
              <Input
                label="Contraseña"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Ingresa tu contraseña"
                value={form.password}
                onChange={handleChange}
                required
                disabled={loading}
              />

              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="
                  absolute right-3 top-9 rounded-lg p-2
                  text-neutral-400 hover:text-neutral-700
                "
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPassword
                  ? <EyeOff size={18} />
                  : <Eye size={18} />}
              </button>
            </div>

            {isRegister && (
              <Input
                label="Confirmar contraseña"
                name="confirmPassword"
                type="password"
                placeholder="Repite tu contraseña"
                value={form.confirmPassword}
                onChange={handleChange}
                required
                disabled={loading}
              />
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
              >
                {success}
              </div>
            )}

            <Button
              type="submit"
              size="lg"
              fullWidth
              disabled={loading}
            >
              {loading
                ? 'Procesando...'
                : isRegister
                  ? 'Crear mi cuenta'
                  : 'Iniciar sesión'}

              {!loading && <ArrowRight size={18} />}
            </Button>
          </form>

          <p className="mt-8 text-center text-xs text-neutral-400">
            Tus finanzas personales, en un solo lugar.
          </p>
        </div>
      </section>
    </main>
  )
}

export default WelcomePage


import { useLocation, useNavigate } from 'react-router-dom'
import { Bell, Search, LogOut } from 'lucide-react'

import { navigationGroups } from '../../routes/navigation'
import { useAuth } from '../../contexts/AuthContext'

import IconButton from '../ui/IconButton'

function Header() {
  const location = useLocation()
  const navigate = useNavigate()

  const { user, signOut } = useAuth()

  const currentItem = navigationGroups
    .flatMap((group) => group.items)
    .find((item) => item.path === location.pathname)

  const pageTitle = currentItem?.label ?? 'My Finance'

  const currentDate = new Intl.DateTimeFormat('es-CL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date())

  async function handleSignOut() {
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Error al cerrar sesión:', error)
      alert('No fue posible cerrar la sesión. Inténtalo nuevamente.')
    }
  }

  return (
    <header className="
      flex min-h-20 items-center justify-between gap-4
      border-b border-neutral-200 bg-white px-5
      md:px-8
    ">
      <div>
        <h2 className="text-lg font-bold text-neutral-900">
          {pageTitle}
        </h2>

        <p className="hidden text-xs capitalize text-neutral-500 sm:block">
          {currentDate}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <IconButton
          icon={Search}
          label="Buscar"
        />

        <IconButton
          icon={Bell}
          label="Notificaciones"
        />

        <div className="ml-2 hidden max-w-44 text-right sm:block">
          <p className="truncate text-xs font-semibold text-neutral-800">
            {user?.email}
          </p>

          <p className="text-xs text-neutral-500">
            Mi cuenta
          </p>
        </div>

        <div className="
          flex h-9 w-9 shrink-0 items-center justify-center
          rounded-full bg-primary-100 text-sm font-bold
          text-primary-700
        ">
          MF
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          title="Cerrar sesión"
          aria-label="Cerrar sesión"
          className="
            ml-1 flex items-center gap-2 rounded-xl
            px-3 py-2 text-sm font-medium
            text-neutral-500 transition
            hover:bg-red-50 hover:text-red-600
          "
        >
          <LogOut size={18} />
          <span className="hidden md:inline">
            Salir
          </span>
        </button>
      </div>
    </header>
  )
}

export default Header

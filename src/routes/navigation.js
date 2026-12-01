
import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
} from 'lucide-react'

export const navigationGroups = [
  {
    title: 'GENERAL',
    items: [
      {
        label: 'Dashboard',
        path: '/',
        icon: LayoutDashboard,
      },
      {
        label: 'Movimientos',
        path: '/movimientos',
        icon: ArrowLeftRight,
      },
    ],
  },
  {
    title: 'FINANZAS',
    items: [
      {
        label: 'Cuentas',
        path: '/cuentas',
        icon: Wallet,
      },
    ],
  },
]

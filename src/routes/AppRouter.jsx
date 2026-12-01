
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'

import AppLayout from '../layouts/AppLayout'
import DashboardPage from '../modules/dashboard/DashboardPage'
import TransactionsPage from '../modules/transactions/TransactionsPage'
import AccountsPage from '../modules/accounts/AccountsPage'
import WelcomePage from '../modules/auth/WelcomePage'
import ProtectedRoute from '../components/auth/ProtectedRoute'

function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<WelcomePage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="movimientos" element={<TransactionsPage />} />
            <Route path="cuentas" element={<AccountsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  )
}

export default AppRouter

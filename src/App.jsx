
import AppRouter from './routes/AppRouter'
import { AuthProvider } from './contexts/AuthContext'
import { FinanceProvider } from './contexts/FinanceContext'

function App() {
  return (
    <AuthProvider>
      <FinanceProvider>
        <AppRouter />
      </FinanceProvider>
    </AuthProvider>
  )
}

export default App

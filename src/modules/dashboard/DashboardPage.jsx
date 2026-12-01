
import { useState } from "react";

import PeriodSelector from "./components/PeriodSelector";
import SummaryCards from "./components/SummaryCards";
import MoneyDistribution from "./components/MoneyDistribution";
import IncomeExpenseChart from "./components/IncomeExpenseChart";
import RecentTransactions from "./components/RecentTransactions";

import useDashboardData from "./hooks/useDashboardData";

function DashboardPage() {
  const [selectedPeriod, setSelectedPeriod] = useState(() => {
    const now = new Date();

    return [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
    ].join("-");
  });

  const {
    totalBalance,
    totalIncome,
    totalExpenses,
    recentTransactions,
    monthlyTransactions,
    allocations,
    loading,
    error,
  } = useDashboardData(selectedPeriod);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">
            ¡Bienvenida a My Finance!
          </h1>

          <p className="mt-1 text-sm text-neutral-500">
            Aquí tienes un resumen de tus finanzas personales.
          </p>
        </div>

        <PeriodSelector
          value={selectedPeriod}
          onChange={setSelectedPeriod}
        />
      </div>

      {/* Estado de carga */}
      {loading && (
        <div
          className="rounded-xl border border-neutral-200 bg-white p-8 text-center"
          role="status"
        >
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-purple-600 border-t-transparent" />

          <p className="mt-4 text-sm text-neutral-500">
            Cargando tus datos financieros...
          </p>
        </div>
      )}

      {/* Estado de error */}
      {!loading && error && (
        <div
          className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
          role="alert"
        >
          <p className="font-semibold">
            No fue posible cargar tu información financiera.
          </p>

          <p className="mt-1">{error}</p>
        </div>
      )}

      {/* Contenido financiero */}
      {!loading && !error && (
        <>
          {/* Resumen financiero */}
          <SummaryCards
            totalBalance={totalBalance}
            totalIncome={totalIncome}
            totalExpenses={totalExpenses}
          />

          {/* Distribución y gráfico */}
          <div className="grid gap-6 xl:grid-cols-2">
            <MoneyDistribution allocations={allocations} />

            <IncomeExpenseChart
              transactions={monthlyTransactions}
              period={selectedPeriod}
            />
          </div>

          {/* Movimientos recientes */}
          <RecentTransactions
            transactions={recentTransactions}
          />
        </>
      )}
    </div>
  );
}

export default DashboardPage;

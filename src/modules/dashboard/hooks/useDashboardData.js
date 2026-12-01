
import { useMemo } from "react";
import { useFinance } from "../../../contexts/FinanceContext";

function useDashboardData(selectedPeriod) {
  const {
    accounts,
    transactions,
    allocations,
    loadingAccounts,
    loadingTransactions,
    loadingAllocations,
    accountsError,
    transactionsError,
    allocationsError,
  } = useFinance();

  const totalBalance = useMemo(() => {
    return accounts.reduce(
      (total, account) => total + Number(account.balance || 0),
      0
    );
  }, [accounts]);

  const monthlyTransactions = useMemo(() => {
    if (!selectedPeriod) return [];

    return transactions.filter(
      (transaction) =>
        transaction.date?.startsWith(selectedPeriod) &&
        transaction.status === "confirmed"
    );
  }, [selectedPeriod, transactions]);

  const totalIncome = useMemo(() => {
    return monthlyTransactions
      .filter((transaction) => transaction.type === "income")
      .reduce(
        (total, transaction) => total + Number(transaction.amount || 0),
        0
      );
  }, [monthlyTransactions]);

  const totalExpenses = useMemo(() => {
    return monthlyTransactions
      .filter((transaction) => transaction.type === "expense")
      .reduce(
        (total, transaction) => total + Number(transaction.amount || 0),
        0
      );
  }, [monthlyTransactions]);

  const monthlyBalance = totalIncome - totalExpenses;

  const recentTransactions = useMemo(() => {
    return [...monthlyTransactions]
      .sort(
        (a, b) =>
          new Date(b.date).getTime() - new Date(a.date).getTime()
      )
      .slice(0, 5);
  }, [monthlyTransactions]);

  const loading =
    loadingAccounts ||
    loadingTransactions ||
    loadingAllocations;

  const error =
    accountsError ||
    transactionsError ||
    allocationsError ||
    "";

  return {
    totalBalance,
    totalIncome,
    totalExpenses,
    monthlyBalance,
    recentTransactions,
    monthlyTransactions,
    allocations,
    loading,
    loadingAccounts,
    loadingTransactions,
    loadingAllocations,
    error,
  };
}

export default useDashboardData;

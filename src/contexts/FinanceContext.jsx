import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { supabase } from "../services/supabase";
import { useAuth } from "./AuthContext";

import {
  calculateAccountBalances,
  calculateCreditCardBalances,
} from "../modules/transactions/utils/transactionUtils";

const FinanceContext = createContext(null);

// Convierte cuentas de Supabase al formato de React.
function mapAccountFromDatabase(account) {
  return {
    id: account.id,
    userId: account.user_id,
    name: account.name,
    type: account.type,
    initialBalance: Number(account.initial_balance),
    status: account.status,
    createdAt: account.created_at,
    updatedAt: account.updated_at,
  };
}

// Convierte movimientos de Supabase al formato de React.
function mapTransactionFromDatabase(transaction) {
  return {
    id: transaction.id,
    userId: transaction.user_id,
    accountId: transaction.account_id,
    destinationAccountId: transaction.destination_account_id,
    description: transaction.description,
    category: transaction.category,
    type: transaction.type,
    amount: Number(transaction.amount),
    date: transaction.date,
    status: transaction.status,
    createdAt: transaction.created_at,
    updatedAt: transaction.updated_at,
  };
}

export function FinanceProvider({ children }) {
  const { user, loading: authLoading } = useAuth();

  const [accountList, setAccountList] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [creditCards, setCreditCards] = useState([]);

  // Asignaciones de dinero.
  const [allocations, setAllocations] = useState({
    reserved: 0,
    savings: 0,
  });

  // Estados de carga.
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [loadingTransactions, setLoadingTransactions] = useState(true);
  const [loadingAllocations, setLoadingAllocations] = useState(true);

  // Estados de error.
  const [accountsError, setAccountsError] = useState("");
  const [transactionsError, setTransactionsError] = useState("");
  const [allocationsError, setAllocationsError] = useState("");

  // --------------------------------
  // CARGAR CUENTAS
  // --------------------------------

  useEffect(() => {
    let isMounted = true;

    async function loadAccounts() {
      if (authLoading) return;

      if (!user) {
        setAccountList([]);
        setLoadingAccounts(false);
        return;
      }

      setLoadingAccounts(true);
      setAccountsError("");

      const { data, error } = await supabase
        .from("accounts")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });

      if (!isMounted) return;

      if (error) {
        console.error("Error al cargar cuentas:", error);
        setAccountsError("No fue posible cargar tus cuentas.");
        setAccountList([]);
      } else {
        setAccountList(data.map(mapAccountFromDatabase));
      }

      setLoadingAccounts(false);
    }

    loadAccounts();

    return () => {
      isMounted = false;
    };
  }, [user, authLoading]);

  // --------------------------------
  // CARGAR MOVIMIENTOS
  // --------------------------------

  useEffect(() => {
    let isMounted = true;

    async function loadTransactions() {
      if (authLoading) return;

      if (!user) {
        setTransactions([]);
        setLoadingTransactions(false);
        return;
      }

      setLoadingTransactions(true);
      setTransactionsError("");

      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", user.id)
        .order("date", { ascending: false });

      if (!isMounted) return;

      if (error) {
        console.error("Error al cargar movimientos:", error);
        setTransactionsError("No fue posible cargar tus movimientos.");
        setTransactions([]);
      } else {
        setTransactions(data.map(mapTransactionFromDatabase));
      }

      setLoadingTransactions(false);
    }

    loadTransactions();

    return () => {
      isMounted = false;
    };
  }, [user, authLoading]);

  // --------------------------------
  // CARGAR ASIGNACIONES
  // --------------------------------

  useEffect(() => {
    let isMounted = true;

    async function loadAllocations() {
      if (authLoading) return;

      if (!user) {
        setAllocations({
          reserved: 0,
          savings: 0,
        });

        setLoadingAllocations(false);
        return;
      }

      setLoadingAllocations(true);
      setAllocationsError("");

      const { data, error } = await supabase
        .from("allocations")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!isMounted) return;

      if (error) {
        console.error("Error al cargar asignaciones:", error);

        setAllocationsError("No fue posible cargar tus asignaciones.");

        setLoadingAllocations(false);
        return;
      }

      // Si el usuario todavía no tiene asignaciones,
      // creamos su registro inicial.
      if (!data) {
        const { data: newData, error: insertError } = await supabase
          .from("allocations")
          .insert({
            user_id: user.id,
            reserved_amount: 0,
            savings_amount: 0,
          })
          .select()
          .single();

        if (!isMounted) return;

        if (insertError) {
          console.error("Error al crear asignaciones:", insertError);

          setAllocationsError("No fue posible inicializar tus asignaciones.");
        } else {
          setAllocations({
            reserved: Number(newData.reserved_amount),
            savings: Number(newData.savings_amount),
          });
        }
      } else {
        setAllocations({
          reserved: Number(data.reserved_amount),
          savings: Number(data.savings_amount),
        });
      }

      setLoadingAllocations(false);
    }

    loadAllocations();

    return () => {
      isMounted = false;
    };
  }, [user, authLoading]);

  // --------------------------------
  // SALDOS CALCULADOS
  // --------------------------------

  const accounts = useMemo(() => {
    return calculateAccountBalances(accountList, transactions);
  }, [accountList, transactions]);

  const calculatedCreditCards = useMemo(() => {
    return calculateCreditCardBalances(creditCards, transactions);
  }, [creditCards, transactions]);

  // --------------------------------
  // DISTRIBUCIÓN DEL DINERO
  // --------------------------------

  // Saldo total de todas las cuentas.
  const totalBalance = useMemo(() => {
    return accounts.reduce(
      (total, account) => total + Number(account.balance || 0),
      0,
    );
  }, [accounts]);

  // Dinero que todavía no tiene una asignación.
  const unassignedAmount =
    totalBalance - allocations.reserved - allocations.savings;

  // Actualizar la distribución del dinero.
  async function updateAllocations(updatedData) {
    if (!user) return false;

    const reserved = Number(updatedData.reserved);
    const savings = Number(updatedData.savings);

    // Validar que sean montos enteros y positivos.
    if (
      !Number.isSafeInteger(reserved) ||
      !Number.isSafeInteger(savings) ||
      reserved < 0 ||
      savings < 0
    ) {
      setAllocationsError("Los montos ingresados no son válidos.");

      return false;
    }

    // Evitar asignar más dinero del disponible.
    if (reserved + savings > totalBalance) {
      setAllocationsError(
        "No puedes asignar más dinero del que tienes disponible.",
      );

      return false;
    }

    setAllocationsError("");

    const { data, error } = await supabase
      .from("allocations")
      .update({
        reserved_amount: reserved,
        savings_amount: savings,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) {
      console.error("Error al actualizar asignaciones:", error);

      setAllocationsError("No fue posible guardar la distribución.");

      return false;
    }

    setAllocations({
      reserved: Number(data.reserved_amount),
      savings: Number(data.savings_amount),
    });

    return true;
  }

  // --------------------------------
  // CUENTAS
  // --------------------------------

  async function addAccount(accountData) {
    if (!user) return null;

    setAccountsError("");

    const { data, error } = await supabase
      .from("accounts")
      .insert({
        user_id: user.id,
        name: accountData.name,
        type: accountData.type,
        initial_balance: Number(accountData.initialBalance),
        status: "active",
      })
      .select()
      .single();

    if (error) {
      console.error("Error al crear cuenta:", error);
      setAccountsError("No fue posible guardar la cuenta.");
      return null;
    }

    const newAccount = mapAccountFromDatabase(data);

    setAccountList((current) => [...current, newAccount]);

    return newAccount;
  }

  async function updateAccount(accountId, updatedData) {
    if (!user) return null;

    setAccountsError("");

    const { data, error } = await supabase
      .from("accounts")
      .update({
        name: updatedData.name,
        type: updatedData.type,
      })
      .eq("id", accountId)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) {
      console.error("Error al actualizar cuenta:", error);
      setAccountsError("No fue posible actualizar la cuenta.");
      return null;
    }

    const updatedAccount = mapAccountFromDatabase(data);

    setAccountList((current) =>
      current.map((account) =>
        String(account.id) === String(accountId) ? updatedAccount : account,
      ),
    );

    return updatedAccount;
  }

  async function changeAccountStatus(accountId, status) {
    if (!user) return false;

    setAccountsError("");

    const { data, error } = await supabase
      .from("accounts")
      .update({ status })
      .eq("id", accountId)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) {
      console.error("Error al cambiar estado de cuenta:", error);

      setAccountsError("No fue posible cambiar el estado de la cuenta.");

      return false;
    }

    const updatedAccount = mapAccountFromDatabase(data);

    setAccountList((current) =>
      current.map((account) =>
        String(account.id) === String(accountId) ? updatedAccount : account,
      ),
    );

    return true;
  }

  async function deactivateAccount(accountId) {
    return changeAccountStatus(accountId, "inactive");
  }

  async function reactivateAccount(accountId) {
    return changeAccountStatus(accountId, "active");
  }

  async function deleteAccount(accountId) {
    if (!user) return false;

    const hasTransactions = transactions.some(
      (transaction) =>
        String(transaction.accountId) === String(accountId) ||
        String(transaction.destinationAccountId) === String(accountId),
    );

    if (hasTransactions) return false;

    setAccountsError("");

    const { error } = await supabase
      .from("accounts")
      .delete()
      .eq("id", accountId)
      .eq("user_id", user.id);

    if (error) {
      console.error("Error al eliminar cuenta:", error);

      setAccountsError(
        "No fue posible eliminar la cuenta. Comprueba que no tenga movimientos asociados.",
      );

      return false;
    }

    setAccountList((current) =>
      current.filter((account) => String(account.id) !== String(accountId)),
    );

    return true;
  }

  function isAccountActive(accountId) {
    return accountList.some(
      (account) =>
        String(account.id) === String(accountId) && account.status === "active",
    );
  }

  // --------------------------------
  // TARJETAS DE CRÉDITO
  // TEMPORALMENTE EN MEMORIA
  // --------------------------------

  function addCreditCard(cardData) {
    const newCreditCard = {
      ...cardData,
      id: Date.now(),
      status: "active",
    };

    setCreditCards((current) => [...current, newCreditCard]);

    return newCreditCard;
  }

  function updateCreditCard(cardId, updatedData) {
    setCreditCards((current) =>
      current.map((card) =>
        card.id === cardId ? { ...card, ...updatedData } : card,
      ),
    );
  }

  function deactivateCreditCard(cardId) {
    setCreditCards((current) =>
      current.map((card) =>
        card.id === cardId ? { ...card, status: "inactive" } : card,
      ),
    );
  }

  function reactivateCreditCard(cardId) {
    setCreditCards((current) =>
      current.map((card) =>
        card.id === cardId ? { ...card, status: "active" } : card,
      ),
    );
  }

  function deleteCreditCard(cardId) {
    const card = creditCards.find((item) => item.id === cardId);

    if (!card) return false;

    const hasTransactions = transactions.some(
      (transaction) => transaction.creditCardId === cardId,
    );

    if (hasTransactions) return false;

    setCreditCards((current) => current.filter((item) => item.id !== cardId));

    return true;
  }

  function isCreditCardActive(cardId) {
    return creditCards.some(
      (card) => card.id === cardId && card.status === "active",
    );
  }

  // --------------------------------
  // MOVIMIENTOS EN SUPABASE
  // --------------------------------

  async function addTransaction(transaction) {
    if (!user) return null;

    setTransactionsError("");

    const originAccount = accountList.find(
      (account) => String(account.id) === String(transaction.accountId),
    );

    if (!originAccount || originAccount.status !== "active") {
      setTransactionsError("La cuenta de origen no está disponible.");

      return null;
    }

    let destinationAccount = null;

    if (transaction.type === "transfer") {
      destinationAccount = accountList.find(
        (account) =>
          String(account.id) === String(transaction.destinationAccountId),
      );

      if (!destinationAccount || destinationAccount.status !== "active") {
        setTransactionsError("La cuenta de destino no está disponible.");

        return null;
      }

      if (String(originAccount.id) === String(destinationAccount.id)) {
        setTransactionsError(
          "Las cuentas de origen y destino deben ser diferentes.",
        );

        return null;
      }
    }

    const amount = Number(transaction.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setTransactionsError("El monto del movimiento no es válido.");

      return null;
    }

    const payload = {
      user_id: user.id,
      account_id: originAccount.id,
      destination_account_id: destinationAccount?.id ?? null,
      description: transaction.description.trim(),
      category: transaction.category || null,
      type: transaction.type,
      amount,
      date: transaction.date,
      status: transaction.status || "confirmed",
    };

    const { data, error } = await supabase
      .from("transactions")
      .insert(payload)
      .select()
      .single();

    if (error) {
      console.error("Error al guardar movimiento:", error);

      setTransactionsError(
        "No fue posible guardar el movimiento. Inténtalo nuevamente.",
      );

      return null;
    }

    const newTransaction = mapTransactionFromDatabase(data);

    setTransactions((current) => [...current, newTransaction]);

    return newTransaction;
  }

  // Cambiar el estado de un movimiento en Supabase.
  async function updateTransactionStatus(transactionId, newStatus) {
    if (!user) return null;

    const transaction = transactions.find(
      (item) => String(item.id) === String(transactionId),
    );

    if (!transaction) {
      setTransactionsError("No se encontró el movimiento.");
      return null;
    }

    // Solo permitimos estas transiciones.
    const allowedTransitions = {
      pending: ["confirmed", "cancelled"],
      confirmed: ["cancelled"],
      cancelled: [],
    };

    if (!allowedTransitions[transaction.status]?.includes(newStatus)) {
      setTransactionsError("No es posible realizar este cambio de estado.");
      return null;
    }

    setTransactionsError("");

    const { data, error } = await supabase
      .from("transactions")
      .update({
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", transactionId)
      .eq("user_id", user.id)
      .eq("status", transaction.status)
      .select()
      .single();

    if (error) {
      console.error("Error al actualizar movimiento:", error);

      setTransactionsError(
        "No fue posible actualizar el movimiento. Inténtalo nuevamente.",
      );

      return null;
    }

    const updatedTransaction = mapTransactionFromDatabase(data);

    setTransactions((current) =>
      current.map((item) =>
        String(item.id) === String(transactionId) ? updatedTransaction : item,
      ),
    );

    return updatedTransaction;
  }

  // --------------------------------
  // CONTEXTO
  // --------------------------------

  const value = {
    accounts,
    transactions,
    creditCards: calculatedCreditCards,

    // Asignaciones.
    allocations: {
      ...allocations,
      unassigned: unassignedAmount,
    },

    loadingAccounts,
    loadingTransactions,
    loadingAllocations,

    accountsError,
    transactionsError,
    allocationsError,

    // Distribución.
    updateAllocations,

    // Cuentas.
    addAccount,
    updateAccount,
    deactivateAccount,
    reactivateAccount,
    deleteAccount,
    isAccountActive,

    // Tarjetas.
    addCreditCard,
    updateCreditCard,
    deactivateCreditCard,
    reactivateCreditCard,
    deleteCreditCard,
    isCreditCardActive,

    // Movimientos.
    addTransaction,
    updateTransactionStatus,
  };

  return (
    <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
  );
}

export function useFinance() {
  const context = useContext(FinanceContext);

  if (!context) {
    throw new Error("useFinance debe utilizarse dentro de FinanceProvider");
  }

  return context;
}

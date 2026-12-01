
import { useState } from "react";

import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import Modal from "../../../components/ui/Modal";

import { useFinance } from "../../../contexts/FinanceContext";

function formatCurrency(amount) {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

function MoneyDistribution({ allocations }) {
  const {
    updateAllocations,
    allocationsError,
    loadingAllocations,
    accounts,
  } = useFinance();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reserved, setReserved] = useState("0");
  const [savings, setSavings] = useState("0");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const safeAllocations = {
    unassigned: Number(allocations?.unassigned) || 0,
    reserved: Number(allocations?.reserved) || 0,
    savings: Number(allocations?.savings) || 0,
  };

  const total =
    safeAllocations.unassigned +
    safeAllocations.reserved +
    safeAllocations.savings;

  const items = [
    {
      label: "Sin asignar",
      amount: safeAllocations.unassigned,
      color: "bg-primary-500",
    },
    {
      label: "Reservado",
      amount: safeAllocations.reserved,
      color: "bg-violet-300",
    },
    {
      label: "Ahorros",
      amount: safeAllocations.savings,
      color: "bg-emerald-500",
    },
  ];

  function openModal() {
    setReserved(String(safeAllocations.reserved));
    setSavings(String(safeAllocations.savings));
    setFormError("");
    setIsModalOpen(true);
  }

  function closeModal() {
    if (saving) return;
    setIsModalOpen(false);
    setFormError("");
  }

  async function handleSave() {
    setFormError("");

    const reservedAmount = Number(reserved);
    const savingsAmount = Number(savings);

    if (
      !Number.isSafeInteger(reservedAmount) ||
      !Number.isSafeInteger(savingsAmount) ||
      reservedAmount < 0 ||
      savingsAmount < 0
    ) {
      setFormError("Ingresa montos enteros válidos y no negativos.");
      return;
    }

    setSaving(true);

    try {
      const success = await updateAllocations({
        reserved: reservedAmount,
        savings: savingsAmount,
      });

      if (success) {
        setIsModalOpen(false);
      } else {
        setFormError(
          allocationsError ||
            "No fue posible guardar la distribución."
        );
      }
    } catch (error) {
      console.error("Error al guardar distribución:", error);
      setFormError("Ocurrió un error al guardar los cambios.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Card
        title="Distribución de tu dinero"
        description="Cómo está organizado el saldo de tus cuentas"
        action={
          <Button
            variant="outline"
            onClick={openModal}
            disabled={loadingAllocations}
          >
            Editar distribución
          </Button>
        }
      >
        <div className="flex h-3 overflow-hidden rounded-full bg-neutral-100">
          {items.map((item) => (
            <div
              key={item.label}
              className={item.color}
              style={{
                width: `${
                  total > 0 ? (item.amount / total) * 100 : 0
                }%`,
              }}
            />
          ))}
        </div>

        <div className="mt-5 space-y-5">
          {items.map((item) => {
            const percentage =
              total > 0 ? (item.amount / total) * 100 : 0;

            return (
              <div key={item.label}>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`h-3 w-3 rounded-full ${item.color}`}
                    />

                    <span className="text-sm text-neutral-600">
                      {item.label}
                    </span>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-semibold text-neutral-900">
                      {formatCurrency(item.amount)}
                    </p>

                    <p className="text-xs text-neutral-500">
                      {percentage.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title="Editar distribución"
        description="Organiza cómo quieres distribuir el dinero de tus cuentas."
      >
        <div className="space-y-5">
          <div className="rounded-xl bg-neutral-50 p-4">
            <p className="text-sm text-neutral-500">
              Saldo total de tus cuentas
            </p>

            <p className="mt-1 text-xl font-semibold text-neutral-900">
              {formatCurrency(
                accounts.reduce(
                  (sum, account) =>
                    sum + Number(account.balance || 0),
                  0
                )
              )}
            </p>
          </div>

          <Input
            label="Dinero reservado"
            name="reserved"
            inputType="number"
            value={reserved}
            onChange={(event) => setReserved(event.target.value)}
            placeholder="0"
          />

          <Input
            label="Ahorros"
            name="savings"
            inputType="number"
            value={savings}
            onChange={(event) => setSavings(event.target.value)}
            placeholder="0"
          />

          <div className="rounded-xl border border-neutral-200 p-4">
            <p className="text-sm text-neutral-500">
              Dinero que quedará sin asignar
            </p>

            <p className="mt-1 text-lg font-semibold text-neutral-900">
              {formatCurrency(
                accounts.reduce(
                  (sum, account) =>
                    sum + Number(account.balance || 0),
                  0
                ) -
                  (Number(reserved) || 0) -
                  (Number(savings) || 0)
              )}
            </p>
          </div>

          {formError && (
            <p className="text-sm text-red-600">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={closeModal}
              disabled={saving}
            >
              Cancelar
            </Button>

            <Button
              variant="primary"
              onClick={handleSave}
              disabled={saving || loadingAllocations}
            >
              {saving ? "Guardando..." : "Guardar cambios"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

export default MoneyDistribution;

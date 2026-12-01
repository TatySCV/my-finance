
import { useState } from "react";

import Input from "../../../components/ui/Input";
import Select from "../../../components/ui/Select";
import Button from "../../../components/ui/Button";

const categoriesByType = {
  income: [
    "Sueldo",
    "Viáticos",
    "Bonos",
    "Ventas",
    "Transferencias recibidas",
    "Otros ingresos",
  ],
  expense: [
    "Alimentación",
    "Transporte",
    "Vivienda",
    "Servicios básicos",
    "Salud",
    "Educación",
    "Entretenimiento",
    "Compras",
    "Mascotas",
    "Suscripciones",
    "Otros gastos",
  ],
};

const typeOptions = [
  { value: "income", label: "Ingreso" },
  { value: "expense", label: "Gasto" },
  { value: "transfer", label: "Transferencia" },
];

const statusOptions = [
  { value: "confirmed", label: "Confirmado" },
  { value: "pending", label: "Pendiente" },
];

function TransactionForm({
  accounts = [],
  onSubmit,
  onCancel,
}) {
  const [formData, setFormData] = useState({
    description: "",
    type: "expense",
    amount: "",
    date: new Date().toLocaleDateString("en-CA"),
    accountId: "",
    destinationAccountId: "",
    category: "",
    status: "confirmed",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
      ...(name === "type"
        ? {
            accountId: "",
            destinationAccountId: "",
            category: "",
          }
        : {}),
    }));

    setErrors((current) => ({
      ...current,
      [name]: "",
      ...(name === "type"
        ? {
            accountId: "",
            destinationAccountId: "",
            category: "",
          }
        : {}),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSubmitting) return;

    const newErrors = {};
    const amount = Number(formData.amount);

    if (!formData.description.trim()) {
      newErrors.description = "Ingresa una descripción.";
    }

    if (
      formData.amount === "" ||
      !Number.isSafeInteger(amount) ||
      amount <= 0
    ) {
      newErrors.amount = "Ingresa un monto válido, sin decimales.";
    }

    if (!formData.date) {
      newErrors.date = "Selecciona una fecha.";
    }

    const selectedAccount = accounts.find(
      (account) =>
        String(account.id) === String(formData.accountId) &&
        account.status === "active"
    );

    const selectedDestination = accounts.find(
      (account) =>
        String(account.id) === String(formData.destinationAccountId) &&
        account.status === "active"
    );

    if (!formData.accountId) {
      newErrors.accountId = "Selecciona una cuenta.";
    } else if (!selectedAccount) {
      newErrors.accountId = "La cuenta seleccionada no está activa.";
    }

    if (
      formData.type !== "transfer" &&
      !formData.category
    ) {
      newErrors.category = "Selecciona una categoría.";
    }

    if (formData.type === "transfer") {
      if (!formData.destinationAccountId) {
        newErrors.destinationAccountId =
          "Selecciona la cuenta de destino.";
      } else if (!selectedDestination) {
        newErrors.destinationAccountId =
          "La cuenta de destino no está activa.";
      }

      if (
        formData.accountId &&
        String(formData.accountId) ===
          String(formData.destinationAccountId)
      ) {
        newErrors.destinationAccountId =
          "Selecciona una cuenta diferente.";
      }
    }

    if (
      !statusOptions.some(
        (option) => option.value === formData.status
      )
    ) {
      newErrors.status = "Selecciona un estado válido.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const transaction = {
      description: formData.description.trim(),
      type: formData.type,
      amount,
      date: formData.date,
      accountId: selectedAccount.id,
      status: formData.status,

      ...(formData.type === "transfer"
        ? { destinationAccountId: selectedDestination.id }
        : {}),

      ...(formData.type !== "transfer"
        ? { category: formData.category }
        : {}),
    };

    setIsSubmitting(true);

    try {
      const success = await onSubmit(transaction);

      if (!success) {
        setErrors((current) => ({
          ...current,
          submit:
            "No fue posible guardar el movimiento. Revisa los datos e inténtalo nuevamente.",
        }));
      }
    } catch (error) {
      console.error("Error al guardar movimiento:", error);

      setErrors((current) => ({
        ...current,
        submit:
          "Ocurrió un error al guardar el movimiento. Inténtalo nuevamente.",
      }));
    } finally {
      setIsSubmitting(false);
    }
  }

  const accountOptions = accounts
    .filter((account) => account.status === "active")
    .map((account) => ({
      value: String(account.id),
      label: account.name,
    }));

  const categoryOptions = (
    categoriesByType[formData.type] || []
  ).map((category) => ({
    value: category,
    label: category,
  }));

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Select
        label="Tipo de movimiento"
        name="type"
        value={formData.type}
        onChange={handleChange}
        options={typeOptions}
        placeholder="Seleccionar tipo"
      />

      <Input
        label="Descripción"
        name="description"
        value={formData.description}
        onChange={handleChange}
        placeholder="Ej. Sueldo, supermercado..."
        error={errors.description}
        required
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Monto"
          name="amount"
          type="number"
          min="1"
          step="1"
          value={formData.amount}
          onChange={handleChange}
          placeholder="0"
          error={errors.amount}
          required
        />

        <Input
          label="Fecha"
          name="date"
          type="date"
          value={formData.date}
          onChange={handleChange}
          error={errors.date}
          required
        />
      </div>

      <Select
        label={
          formData.type === "transfer"
            ? "Cuenta de origen"
            : "Cuenta"
        }
        name="accountId"
        value={formData.accountId}
        onChange={handleChange}
        options={accountOptions}
        placeholder="Seleccionar cuenta"
        error={errors.accountId}
        required
      />

      {formData.type === "transfer" ? (
        <Select
          label="Cuenta de destino"
          name="destinationAccountId"
          value={formData.destinationAccountId}
          onChange={handleChange}
          options={accountOptions.filter(
            (account) => account.value !== formData.accountId
          )}
          placeholder="Seleccionar cuenta de destino"
          error={errors.destinationAccountId}
          required
        />
      ) : (
        <Select
          label="Categoría"
          name="category"
          value={formData.category}
          onChange={handleChange}
          options={categoryOptions}
          placeholder="Seleccionar categoría"
          error={errors.category}
          required
        />
      )}

      <Select
        label="Estado del movimiento"
        name="status"
        value={formData.status}
        onChange={handleChange}
        options={statusOptions}
        error={errors.status}
        required
      />

      {formData.status === "pending" && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          Este movimiento quedará pendiente y no modificará el saldo
          de tus cuentas hasta que sea confirmado.
        </p>
      )}

      {errors.submit && (
        <p className="text-sm text-red-600" role="alert">
          {errors.submit}
        </p>
      )}

      <div className="flex justify-end gap-3 border-t border-neutral-100 pt-5">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancelar
        </Button>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Guardando..." : "Guardar movimiento"}
        </Button>
      </div>
    </form>
  );
}

export default TransactionForm;

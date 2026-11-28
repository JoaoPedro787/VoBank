import { PurchaseClient } from "../types/purchases.types";

export type PurchaseStatusCategory = "overdue" | "pending" | "paid";

export interface PurchasePaymentSummary {
  category: PurchaseStatusCategory;
  label: string;
  variant: "success" | "destructive" | "secondary" | "warning";
  totalSplits: number;
  paidSplits: number;
  unpaidSplits: number;
  overdueSplits: number;
  paidInstallmentsCount: number;
  totalInstallmentsCount: number;
  paidAmount: number;
  pendingAmount: number;
}

/**
 * Calcula o resumo consolidado de pagamento de uma compra considerando todas
 * as suas parcelas e rateios individuais (splits).
 */
export function getPurchasePaymentSummary(
  purchase: PurchaseClient,
  referenceDate?: Date,
): PurchasePaymentSummary {
  const numericTotal = Number(purchase.totalAmount) || 0;
  const totalInstallmentsCount = purchase.totalInstallments || purchase.installments?.length || 1;

  if (!purchase.installments || purchase.installments.length === 0) {
    return {
      category: "pending",
      label: "Pendente",
      variant: "warning",
      totalSplits: 0,
      paidSplits: 0,
      unpaidSplits: 0,
      overdueSplits: 0,
      paidInstallmentsCount: 0,
      totalInstallmentsCount,
      paidAmount: 0,
      pendingAmount: Math.round(numericTotal * 100) / 100,
    };
  }

  const now = referenceDate ?? new Date();
  let totalSplits = 0;
  let paidSplits = 0;
  let unpaidSplits = 0;
  let overdueSplits = 0;
  let paidInstallmentsCount = 0;
  let paidAmount = 0;
  let pendingAmount = 0;
  let hasOverdue = false;

  for (const inst of purchase.installments) {
    const splits = inst.splits ?? [];
    const due = new Date(inst.dueDate);
    const isPastDue = !Number.isNaN(due.getTime()) && due.getTime() < now.getTime();

    if (splits.length > 0) {
      let allInstSplitsPaid = true;

      for (const split of splits) {
        totalSplits++;
        const splitAmount = Number(split.amount) || 0;

        if (split.isPaid) {
          paidSplits++;
          paidAmount += splitAmount;
        } else {
          allInstSplitsPaid = false;
          unpaidSplits++;
          pendingAmount += splitAmount;
          if (isPastDue) {
            overdueSplits++;
            hasOverdue = true;
          }
        }
      }

      if (allInstSplitsPaid) {
        paidInstallmentsCount++;
      }
    } else {
      const instAmount = Number(inst.amount) || 0;
      pendingAmount += instAmount;
      if (isPastDue) {
        hasOverdue = true;
      }
    }
  }

  const roundedPaid = Math.round(paidAmount * 100) / 100;
  const roundedPending = Math.round(pendingAmount * 100) / 100;

  if (totalSplits > 0 && unpaidSplits === 0) {
    return {
      category: "paid",
      label: totalInstallmentsCount > 1 ? "Quitado" : "Pago",
      variant: "success",
      totalSplits,
      paidSplits,
      unpaidSplits,
      overdueSplits,
      paidInstallmentsCount,
      totalInstallmentsCount,
      paidAmount: roundedPaid,
      pendingAmount: roundedPending,
    };
  }

  if (hasOverdue) {
    return {
      category: "overdue",
      label:
        paidInstallmentsCount > 0
          ? `Vencido (${paidInstallmentsCount}/${totalInstallmentsCount})`
          : "Vencido",
      variant: "destructive",
      totalSplits,
      paidSplits,
      unpaidSplits,
      overdueSplits,
      paidInstallmentsCount,
      totalInstallmentsCount,
      paidAmount: roundedPaid,
      pendingAmount: roundedPending,
    };
  }

  if (paidInstallmentsCount > 0) {
    return {
      category: "pending",
      label: `${paidInstallmentsCount}/${totalInstallmentsCount} pagas`,
      variant: "secondary",
      totalSplits,
      paidSplits,
      unpaidSplits,
      overdueSplits,
      paidInstallmentsCount,
      totalInstallmentsCount,
      paidAmount: roundedPaid,
      pendingAmount: roundedPending,
    };
  }

  if (paidSplits > 0) {
    return {
      category: "pending",
      label: `${paidSplits}/${totalSplits} pagos`,
      variant: "secondary",
      totalSplits,
      paidSplits,
      unpaidSplits,
      overdueSplits,
      paidInstallmentsCount,
      totalInstallmentsCount,
      paidAmount: roundedPaid,
      pendingAmount: roundedPending,
    };
  }

  return {
    category: "pending",
    label: "Pendente",
    variant: "warning",
    totalSplits,
    paidSplits,
    unpaidSplits,
    overdueSplits,
    paidInstallmentsCount,
    totalInstallmentsCount,
    paidAmount: roundedPaid,
    pendingAmount: roundedPending,
  };
}

import { getPurchasePaymentSummary } from "../utils/purchase-status";
import { PurchaseClient } from "../types/purchases.types";

describe("getPurchasePaymentSummary (TDD)", () => {
  const referenceDate = new Date("2026-04-15T12:00:00Z");

  const makePurchase = (overrides: Partial<PurchaseClient>): PurchaseClient => ({
    id: "pur-1",
    userId: "user-1",
    description: "Compra Teste",
    totalAmount: "100.00",
    purchaseDate: "2026-03-01T12:00:00Z",
    paymentMethod: "credit",
    totalInstallments: 1,
    createdAt: "2026-03-01T12:00:00Z",
    updatedAt: "2026-03-01T12:00:00Z",
    installments: [],
    ...overrides,
  });

  it("should return pending when purchase has no installments", () => {
    const summary = getPurchasePaymentSummary(makePurchase({ installments: [] }), referenceDate);

    expect(summary.category).toBe("pending");
    expect(summary.label).toBe("Pendente");
    expect(summary.variant).toBe("warning");
    expect(summary.pendingAmount).toBe(100);
    expect(summary.paidAmount).toBe(0);
  });

  it("should return 'Pago' for single-installment fully paid purchase", () => {
    const purchase = makePurchase({
      totalInstallments: 1,
      installments: [
        {
          id: "inst-1",
          purchaseId: "pur-1",
          installmentNumber: 1,
          amount: "100.00",
          dueDate: "2026-04-05T12:00:00Z",
          billingMonth: 4,
          billingYear: 2026,
          createdAt: "",
          updatedAt: "",
          splits: [
            {
              id: "sp-1",
              installmentId: "inst-1",
              personId: null,
              amount: "100.00",
              isPaid: true,
              createdAt: "",
              updatedAt: "",
            },
          ],
        },
      ],
    });

    const summary = getPurchasePaymentSummary(purchase, referenceDate);
    expect(summary.category).toBe("paid");
    expect(summary.label).toBe("Pago");
    expect(summary.variant).toBe("success");
    expect(summary.paidAmount).toBe(100);
    expect(summary.pendingAmount).toBe(0);
  });

  it("should return 'Quitado' for multi-installment fully paid purchase", () => {
    const purchase = makePurchase({
      totalAmount: "200.00",
      totalInstallments: 2,
      installments: [
        {
          id: "inst-1",
          purchaseId: "pur-1",
          installmentNumber: 1,
          amount: "100.00",
          dueDate: "2026-03-05T12:00:00Z",
          billingMonth: 3,
          billingYear: 2026,
          createdAt: "",
          updatedAt: "",
          splits: [
            {
              id: "sp-1",
              installmentId: "inst-1",
              personId: null,
              amount: "100.00",
              isPaid: true,
              createdAt: "",
              updatedAt: "",
            },
          ],
        },
        {
          id: "inst-2",
          purchaseId: "pur-1",
          installmentNumber: 2,
          amount: "100.00",
          dueDate: "2026-04-05T12:00:00Z",
          billingMonth: 4,
          billingYear: 2026,
          createdAt: "",
          updatedAt: "",
          splits: [
            {
              id: "sp-2",
              installmentId: "inst-2",
              personId: null,
              amount: "100.00",
              isPaid: true,
              createdAt: "",
              updatedAt: "",
            },
          ],
        },
      ],
    });

    const summary = getPurchasePaymentSummary(purchase, referenceDate);
    expect(summary.category).toBe("paid");
    expect(summary.label).toBe("Quitado");
    expect(summary.paidInstallmentsCount).toBe(2);
  });

  it("should return overdue even when previous installments are paid if another unpaid installment is past due", () => {
    const purchase = makePurchase({
      totalAmount: "300.00",
      totalInstallments: 3,
      installments: [
        {
          id: "inst-1",
          purchaseId: "pur-1",
          installmentNumber: 1,
          amount: "100.00",
          dueDate: "2026-03-05T12:00:00Z",
          billingMonth: 3,
          billingYear: 2026,
          createdAt: "",
          updatedAt: "",
          splits: [
            {
              id: "sp-1",
              installmentId: "inst-1",
              personId: null,
              amount: "100.00",
              isPaid: true,
              createdAt: "",
              updatedAt: "",
            },
          ],
        },
        {
          id: "inst-2",
          purchaseId: "pur-1",
          installmentNumber: 2,
          amount: "100.00",
          dueDate: "2026-04-05T12:00:00Z", // vencida em relação a 2026-04-15
          billingMonth: 4,
          billingYear: 2026,
          createdAt: "",
          updatedAt: "",
          splits: [
            {
              id: "sp-2",
              installmentId: "inst-2",
              personId: null,
              amount: "100.00",
              isPaid: false,
              createdAt: "",
              updatedAt: "",
            },
          ],
        },
        {
          id: "inst-3",
          purchaseId: "pur-1",
          installmentNumber: 3,
          amount: "100.00",
          dueDate: "2026-05-05T12:00:00Z",
          billingMonth: 5,
          billingYear: 2026,
          createdAt: "",
          updatedAt: "",
          splits: [
            {
              id: "sp-3",
              installmentId: "inst-3",
              personId: null,
              amount: "100.00",
              isPaid: false,
              createdAt: "",
              updatedAt: "",
            },
          ],
        },
      ],
    });

    const summary = getPurchasePaymentSummary(purchase, referenceDate);
    expect(summary.category).toBe("overdue");
    expect(summary.label).toBe("Vencido (1/3)");
    expect(summary.variant).toBe("destructive");
    expect(summary.overdueSplits).toBe(1);
    expect(summary.paidAmount).toBe(100);
    expect(summary.pendingAmount).toBe(200);
  });

  it("should return partial split progress when single installment is split and partially paid", () => {
    const purchase = makePurchase({
      totalAmount: "100.00",
      totalInstallments: 1,
      installments: [
        {
          id: "inst-1",
          purchaseId: "pur-1",
          installmentNumber: 1,
          amount: "100.00",
          dueDate: "2026-05-05T12:00:00Z", // futura
          billingMonth: 5,
          billingYear: 2026,
          createdAt: "",
          updatedAt: "",
          splits: [
            {
              id: "sp-1",
              installmentId: "inst-1",
              personId: null,
              amount: "50.00",
              isPaid: true,
              createdAt: "",
              updatedAt: "",
            },
            {
              id: "sp-2",
              installmentId: "inst-1",
              personId: "p1",
              amount: "50.00",
              isPaid: false,
              createdAt: "",
              updatedAt: "",
            },
          ],
        },
      ],
    });

    const summary = getPurchasePaymentSummary(purchase, referenceDate);
    expect(summary.category).toBe("pending");
    expect(summary.label).toBe("1/2 pagos");
    expect(summary.variant).toBe("secondary");
  });
});

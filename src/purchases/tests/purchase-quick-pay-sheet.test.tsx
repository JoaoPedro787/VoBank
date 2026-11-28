import * as React from "react";
import { PurchaseQuickPaySheet } from "../components/PurchaseQuickPaySheet";
import { PurchaseClient } from "../types/purchases.types";
import { showToast } from "@/shared/utils/toast";

jest.mock("@/shared/utils/toast", () => ({
  showToast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

describe("PurchaseQuickPaySheet (TDD & Unit)", () => {
  const mockPurchase: PurchaseClient = {
    id: "pur-1",
    userId: "user-1",
    creditCardId: "card-1",
    description: "Supermercado Pão de Açúcar",
    totalAmount: "300.00",
    purchaseDate: "2026-03-10T12:00:00Z",
    paymentMethod: "credit",
    totalInstallments: 2,
    createdAt: "2026-03-10T12:00:00Z",
    updatedAt: "2026-03-10T12:00:00Z",
    creditCard: {
      id: "card-1",
      name: "Nubank",
      flag: "mastercard",
      color: "#820AD1",
      closingDay: 25,
      dueDay: 5,
    },
    installments: [
      {
        id: "inst-1",
        purchaseId: "pur-1",
        installmentNumber: 1,
        amount: "150.00",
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
            amount: "150.00",
            isPaid: true,
            paidAt: "2026-04-02T10:00:00Z",
            createdAt: "",
            updatedAt: "",
          },
        ],
      },
      {
        id: "inst-2",
        purchaseId: "pur-1",
        installmentNumber: 2,
        amount: "150.00",
        dueDate: "2026-05-05T12:00:00Z",
        billingMonth: 5,
        billingYear: 2026,
        createdAt: "",
        updatedAt: "",
        splits: [
          {
            id: "sp-2",
            installmentId: "inst-2",
            personId: null,
            amount: "75.00",
            isPaid: false,
            paidAt: null,
            createdAt: "",
            updatedAt: "",
          },
          {
            id: "sp-3",
            installmentId: "inst-2",
            personId: "p-maria",
            amount: "75.00",
            isPaid: false,
            paidAt: null,
            createdAt: "",
            updatedAt: "",
            person: {
              id: "p-maria",
              name: "Maria",
              color: "#34C759",
            },
          },
        ],
      },
    ],
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const findElementsByTestID = (node: any, targetId: string, acc: any[] = []): any[] => {
    if (!node || typeof node !== "object") return acc;
    if (Array.isArray(node)) {
      for (const child of node) {
        findElementsByTestID(child, targetId, acc);
      }
      return acc;
    }
    if (node.props?.testID === targetId) {
      acc.push(node);
    }
    if (node.props?.children) {
      findElementsByTestID(node.props.children, targetId, acc);
    }
    return acc;
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(React, "useMemo").mockImplementation(<T,>(fn: () => T): T => fn());
    (jest.spyOn(React, "useState") as jest.Mock).mockImplementation((init: unknown) => [
      typeof init === "function" ? (init as () => unknown)() : init,
      jest.fn(),
    ]);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should set isPresented=false when purchase is null", () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rendered: any = PurchaseQuickPaySheet({
      purchase: null,
      onClose: jest.fn(),
      onToggleSplitPaid: jest.fn(),
      onEditPurchase: jest.fn(),
    });

    expect(rendered.props.isPresented).toBe(false);
  });

  it("should render installments and toggle an unpaid split in 1 tap", async () => {
    const onToggleSplitPaid = jest.fn().mockResolvedValueOnce({ id: "sp-2", isPaid: true });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rendered: any = PurchaseQuickPaySheet({
      purchase: mockPurchase,
      onClose: jest.fn(),
      onToggleSplitPaid,
      onEditPurchase: jest.fn(),
    });

    expect(rendered.props.isPresented).toBe(true);

    const [split2Button] = findElementsByTestID(rendered, "quick-pay-split-sp-2");
    expect(split2Button).toBeDefined();

    await split2Button.props.onPress();

    expect(onToggleSplitPaid).toHaveBeenCalledWith("sp-2", true);
    expect(showToast.success).toHaveBeenCalledWith("Parcela marcada como paga!");
  });

  it("should toggle a paid split back to pending in 1 tap", async () => {
    const onToggleSplitPaid = jest.fn().mockResolvedValueOnce({ id: "sp-1", isPaid: false });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rendered: any = PurchaseQuickPaySheet({
      purchase: mockPurchase,
      onClose: jest.fn(),
      onToggleSplitPaid,
      onEditPurchase: jest.fn(),
    });

    const [split1Button] = findElementsByTestID(rendered, "quick-pay-split-sp-1");
    expect(split1Button).toBeDefined();

    await split1Button.props.onPress();

    expect(onToggleSplitPaid).toHaveBeenCalledWith("sp-1", false);
    expect(showToast.success).toHaveBeenCalledWith("Parcela marcada como pendente!");
  });

  it("should show error toast if onToggleSplitPaid rejects", async () => {
    const onToggleSplitPaid = jest.fn().mockRejectedValueOnce(new Error("Erro na API"));

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rendered: any = PurchaseQuickPaySheet({
      purchase: mockPurchase,
      onClose: jest.fn(),
      onToggleSplitPaid,
      onEditPurchase: jest.fn(),
    });

    const [split3Button] = findElementsByTestID(rendered, "quick-pay-split-sp-3");
    await split3Button.props.onPress();

    expect(showToast.error).toHaveBeenCalledWith(
      "Erro ao atualizar status da parcela",
      "Erro na API",
    );
  });

  it("should close sheet and navigate to edit purchase when tapping 'Editar compra'", () => {
    const onClose = jest.fn();
    const onEditPurchase = jest.fn();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rendered: any = PurchaseQuickPaySheet({
      purchase: mockPurchase,
      onClose,
      onToggleSplitPaid: jest.fn(),
      onEditPurchase,
    });

    const [editButton] = findElementsByTestID(rendered, "quick-pay-edit-button");
    expect(editButton).toBeDefined();

    editButton.props.onPress();

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onEditPurchase).toHaveBeenCalledWith(mockPurchase);
  });
});

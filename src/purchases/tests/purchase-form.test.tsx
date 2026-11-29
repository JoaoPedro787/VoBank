import * as React from "react";
import { NewPurchaseForm } from "../components/NewPurchaseForm";
import { EditPurchaseForm } from "../components/EditPurchaseForm";
import { PurchaseForm } from "../components/PurchaseForm";
import { PurchaseClient } from "../types/purchases.types";
import { Person } from "@/people/types/people.types";
import { CreditCard } from "@/credit-cards/types/credit-cards.types";

describe("Purchase Forms (TDD & Unit)", () => {
  const mockPeople: Person[] = [
    {
      id: "p1",
      userId: "u1",
      name: "Maria",
      color: "#ec4899",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "p2",
      userId: "u1",
      name: "João",
      color: "#3b82f6",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  const mockCards: CreditCard[] = [
    {
      id: "c1",
      userId: "u1",
      name: "Nubank",
      flag: "Mastercard",
      color: "#820ad1",
      limit: "5000",
      closingDay: 25,
      dueDay: 5,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  const mockPurchase: PurchaseClient = {
    id: "purchase-1",
    userId: "u1",
    description: "Jantar Especial",
    totalAmount: "180.00",
    purchaseDate: "2026-03-10T12:00:00Z",
    paymentMethod: "credit",
    totalInstallments: 2,
    creditCardId: "c1",
    createdAt: "",
    updatedAt: "",
    creditCard: mockCards[0],
    installments: [],
  };

  it("should instantiate NewPurchaseForm with expected props", () => {
    const handleSave = jest.fn();
    const handleCancel = jest.fn();

    const element = (
      <NewPurchaseForm
        cards={mockCards}
        people={mockPeople}
        onSave={handleSave}
        onCancel={handleCancel}
      />
    );

    expect(element).toBeDefined();
    expect(element.props.cards.length).toBe(1);
    expect(element.props.people.length).toBe(2);
  });

  it("should instantiate EditPurchaseForm with expected props", () => {
    const handleSave = jest.fn();
    const handleDelete = jest.fn();
    const handleCancel = jest.fn();

    const element = (
      <EditPurchaseForm
        purchase={mockPurchase}
        cards={mockCards}
        people={mockPeople}
        onSave={handleSave}
        onDelete={handleDelete}
        onCancel={handleCancel}
      />
    );

    expect(element).toBeDefined();
    expect(element.props.purchase.description).toBe("Jantar Especial");
    expect(element.props.onDelete).toBeDefined();
  });

  it("should support EditPurchaseForm without onDelete callback", () => {
    const handleSave = jest.fn();

    const element = (
      <EditPurchaseForm
        purchase={mockPurchase}
        cards={mockCards}
        people={mockPeople}
        onSave={handleSave}
      />
    );

    expect(element).toBeDefined();
    expect(element.props.onDelete).toBeUndefined();
  });

  it("should instantiate PurchaseForm routing to creation when purchaseToEdit is undefined", () => {
    const handleSaveNew = jest.fn();

    const element = (
      <PurchaseForm cards={mockCards} people={mockPeople} onSaveNew={handleSaveNew} />
    );

    expect(element).toBeDefined();
    expect(element.props.purchaseToEdit).toBeUndefined();
  });

  it("should instantiate PurchaseForm routing to edition when purchaseToEdit is provided", () => {
    const handleSaveEdit = jest.fn();

    const element = (
      <PurchaseForm
        purchaseToEdit={mockPurchase}
        cards={mockCards}
        people={mockPeople}
        onSaveEdit={handleSaveEdit}
      />
    );

    expect(element).toBeDefined();
    expect(element.props.purchaseToEdit?.id).toBe("purchase-1");
  });

  it("should render direct installments input in NewPurchaseForm and clamp typed values", () => {
    const stateSetters: jest.Mock[] = [];
    const useStateSpy = (jest.spyOn(React, "useState") as jest.Mock).mockImplementation(
      (init: unknown) => {
        const setter = jest.fn();
        stateSetters.push(setter);
        return [typeof init === "function" ? (init as () => unknown)() : init, setter];
      },
    );
    const useMemoSpy = jest
      .spyOn(React, "useMemo")
      .mockImplementation(<T,>(fn: () => T): T => fn());
    const useEffectSpy = jest.spyOn(React, "useEffect").mockImplementation(() => {});

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const findByTestID = (node: any, targetId: string): any => {
      if (!node || typeof node !== "object") return null;
      if (Array.isArray(node)) {
        for (const child of node) {
          const found = findByTestID(child, targetId);
          if (found) return found;
        }
        return null;
      }
      if (node.props?.testID === targetId) return node;
      if (node.props?.children) return findByTestID(node.props.children, targetId);
      return null;
    };

    try {
      const rendered = NewPurchaseForm({
        cards: mockCards,
        people: mockPeople,
        onSave: jest.fn(),
      });

      const installmentsInput = findByTestID(rendered, "installments-input");
      expect(installmentsInput).not.toBeNull();
      expect(installmentsInput.props.value).toBe("1");
      expect(installmentsInput.props.keyboardType).toBe("number-pad");

      installmentsInput.props.onChangeText("12");
      expect(stateSetters[6]).toHaveBeenCalledWith(12);
      expect(stateSetters[7]).toHaveBeenCalledWith("12");

      installmentsInput.props.onChangeText("99");
      expect(stateSetters[6]).toHaveBeenCalledWith(36);
      expect(stateSetters[7]).toHaveBeenCalledWith("36");
    } finally {
      useEffectSpy.mockRestore();
      useMemoSpy.mockRestore();
      useStateSpy.mockRestore();
    }
  });
});

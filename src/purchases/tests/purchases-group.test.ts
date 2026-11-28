import { groupPurchases, groupPurchasesByDay } from "../utils/purchases-group";
import { PurchaseClient } from "../types/purchases.types";

describe("groupPurchasesByDay", () => {
  const referenceDate = new Date(2026, 2, 15, 12, 0, 0); // 15 de Março de 2026

  const createMockPurchase = (
    id: string,
    description: string,
    totalAmount: string,
    purchaseDate: string,
  ): PurchaseClient => ({
    id,
    userId: "u1",
    description,
    totalAmount,
    purchaseDate,
    paymentMethod: "credit",
    totalInstallments: 1,
    createdAt: purchaseDate,
    updatedAt: purchaseDate,
    installments: [],
  });

  it("should return an empty array when given an empty list", () => {
    expect(groupPurchasesByDay([])).toEqual([]);
    expect(groupPurchasesByDay(null as unknown as PurchaseClient[])).toEqual([]);
  });

  it("should group purchases by day and calculate totalAmount per group", () => {
    const purchases: PurchaseClient[] = [
      createMockPurchase("p1", "Café", "15.50", "2026-03-15T10:00:00Z"),
      createMockPurchase("p2", "Almoço", "45.00", "2026-03-15T13:00:00Z"),
      createMockPurchase("p3", "Mercado", "120.00", "2026-03-14T18:00:00Z"),
      createMockPurchase("p4", "Farmácia", "50.00", "2026-03-10T09:00:00Z"),
      createMockPurchase("p5", "Presente de Natal", "200.00", "2025-12-25T15:00:00Z"),
    ];

    const groups = groupPurchasesByDay(purchases, { referenceDate });

    expect(groups).toHaveLength(4);

    // Grupo 1: Hoje (15/03/2026)
    expect(groups[0].dateKey).toBe("2026-03-15");
    expect(groups[0].title).toBe("Hoje");
    expect(groups[0].formattedDate).toBe("15/03/2026");
    expect(groups[0].totalAmount).toBe(60.5);
    expect(groups[0].purchases).toHaveLength(2);
    expect(groups[0].purchases.map((p) => p.id)).toEqual(["p1", "p2"]);

    // Grupo 2: Ontem (14/03/2026)
    expect(groups[1].dateKey).toBe("2026-03-14");
    expect(groups[1].title).toBe("Ontem");
    expect(groups[1].formattedDate).toBe("14/03/2026");
    expect(groups[1].totalAmount).toBe(120.0);
    expect(groups[1].purchases).toHaveLength(1);

    // Grupo 3: Mesmo ano (10/03/2026)
    expect(groups[2].dateKey).toBe("2026-03-10");
    expect(groups[2].title).toBe("10 de Março");
    expect(groups[2].formattedDate).toBe("10/03/2026");
    expect(groups[2].totalAmount).toBe(50.0);

    // Grupo 4: Ano anterior (25/12/2025)
    expect(groups[3].dateKey).toBe("2025-12-25");
    expect(groups[3].title).toBe("25 de Dezembro de 2025");
    expect(groups[3].formattedDate).toBe("25/12/2025");
    expect(groups[3].totalAmount).toBe(200.0);
  });

  it("should sort groups in descending chronological order", () => {
    const purchases: PurchaseClient[] = [
      createMockPurchase("p1", "Antigo", "10", "2026-01-01T12:00:00Z"),
      createMockPurchase("p2", "Recente", "20", "2026-03-15T12:00:00Z"),
      createMockPurchase("p3", "Médio", "30", "2026-02-15T12:00:00Z"),
    ];

    const groups = groupPurchasesByDay(purchases, { referenceDate });

    expect(groups.map((g) => g.dateKey)).toEqual(["2026-03-15", "2026-02-15", "2026-01-01"]);
  });
});

describe("groupPurchases (multi-criteria)", () => {
  const referenceDate = new Date("2026-04-15T12:00:00Z");

  const samplePurchases: PurchaseClient[] = [
    {
      id: "pur-overdue",
      userId: "u1",
      creditCardId: "card-inter",
      description: "Cinema",
      totalAmount: "80.00",
      purchaseDate: "2026-03-15T12:00:00Z",
      paymentMethod: "credit",
      totalInstallments: 1,
      createdAt: "",
      updatedAt: "",
      creditCard: {
        id: "card-inter",
        name: "Inter",
        flag: "mastercard",
        color: "#ff7a00",
        closingDay: 10,
        dueDay: 20,
      },
      installments: [
        {
          id: "inst-1",
          purchaseId: "pur-overdue",
          installmentNumber: 1,
          amount: "80.00",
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
              amount: "40.00",
              isPaid: false,
              createdAt: "",
              updatedAt: "",
            },
            {
              id: "sp-2",
              installmentId: "inst-1",
              personId: "p-maria",
              amount: "40.00",
              isPaid: false,
              createdAt: "",
              updatedAt: "",
              person: { id: "p-maria", name: "Maria", color: "#34C759" },
            },
          ],
        },
      ],
    },
    {
      id: "pur-pending",
      userId: "u1",
      creditCardId: "card-nubank",
      description: "Mercado",
      totalAmount: "150.00",
      purchaseDate: "2026-04-10T12:00:00Z",
      paymentMethod: "credit",
      totalInstallments: 1,
      createdAt: "",
      updatedAt: "",
      creditCard: {
        id: "card-nubank",
        name: "Nubank",
        flag: "mastercard",
        color: "#820AD1",
        closingDay: 25,
        dueDay: 5,
      },
      installments: [
        {
          id: "inst-2",
          purchaseId: "pur-pending",
          installmentNumber: 1,
          amount: "150.00",
          dueDate: "2026-05-05T12:00:00Z",
          billingMonth: 5,
          billingYear: 2026,
          createdAt: "",
          updatedAt: "",
          splits: [
            {
              id: "sp-3",
              installmentId: "inst-2",
              personId: null,
              amount: "150.00",
              isPaid: false,
              createdAt: "",
              updatedAt: "",
            },
          ],
        },
      ],
    },
    {
      id: "pur-paid",
      userId: "u1",
      creditCardId: null,
      description: "Café",
      totalAmount: "20.00",
      purchaseDate: "2026-04-12T12:00:00Z",
      paymentMethod: "debit",
      totalInstallments: 1,
      createdAt: "",
      updatedAt: "",
      installments: [
        {
          id: "inst-3",
          purchaseId: "pur-paid",
          installmentNumber: 1,
          amount: "20.00",
          dueDate: "2026-04-12T12:00:00Z",
          billingMonth: 4,
          billingYear: 2026,
          createdAt: "",
          updatedAt: "",
          splits: [
            {
              id: "sp-4",
              installmentId: "inst-3",
              personId: null,
              amount: "20.00",
              isPaid: true,
              createdAt: "",
              updatedAt: "",
            },
          ],
        },
      ],
    },
  ];

  it("should group by status in priority order (Vencidas -> Pendentes -> Pagas) and omit empty buckets", () => {
    const groups = groupPurchases(samplePurchases, "status", { referenceDate });
    expect(groups.map((g) => g.title)).toEqual(["Vencidas", "Pendentes", "Pagas"]);
    expect(groups[0].purchases.map((p) => p.id)).toEqual(["pur-overdue"]);
    expect(groups[1].purchases.map((p) => p.id)).toEqual(["pur-pending"]);
    expect(groups[2].purchases.map((p) => p.id)).toEqual(["pur-paid"]);

    const onlyPaid = groupPurchases([samplePurchases[2]], "status", { referenceDate });
    expect(onlyPaid).toHaveLength(1);
    expect(onlyPaid[0].title).toBe("Pagas");
  });

  it("should group by date using PurchaseGroup format", () => {
    const groups = groupPurchases(samplePurchases, "date", { referenceDate });
    expect(groups.map((g) => g.key)).toEqual(["2026-04-12", "2026-04-10", "2026-03-15"]);
    expect(groups[0].count).toBe(1);
    expect(groups[0].totalAmount).toBe(20);
  });

  it("should group by card and payment method", () => {
    const groups = groupPurchases(samplePurchases, "card", { referenceDate });
    expect(groups.map((g) => g.title)).toEqual(["Inter", "Nubank", "Débito"]);
    expect(groups[0].subtitle).toBe("MASTERCARD");
    expect(groups[0].accentColor).toBe("#ff7a00");
  });

  it("should group by person placing titular first and including split purchases under each participant", () => {
    const groups = groupPurchases(samplePurchases, "person", { referenceDate });
    expect(groups.map((g) => g.title)).toEqual(["Você (Titular)", "Maria"]);
    expect(groups[0].count).toBe(3);
    expect(groups[1].count).toBe(1);
    expect(groups[1].purchases[0].id).toBe("pur-overdue");
  });
});

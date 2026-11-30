import * as React from "react";
import { router } from "expo-router";
import PurchasesScreen from "@/app/(tabs)/purchases";
import { usePurchases } from "../hooks/use-purchases";
import { PurchaseClient } from "../types/purchases.types";

jest.mock("expo-router", () => ({
  router: {
    push: jest.fn(),
    replace: jest.fn(),
  },
}));

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 40, bottom: 20, left: 0, right: 0 }),
}));

jest.mock("@/shared/hooks/useTheme", () => ({
  useTheme: () => ({
    isDark: false,
    toggleColorScheme: jest.fn(),
  }),
}));

jest.mock("../hooks/use-purchases", () => ({
  usePurchases: jest.fn(),
}));

describe("PurchasesScreen Refactor (TDD & Unit)", () => {
  const mockToggleSplitPaid = jest.fn();
  const mockFetchPurchases = jest.fn();

  const mockPurchases: PurchaseClient[] = [
    {
      id: "pur-1",
      userId: "user-1",
      creditCardId: "card-1",
      description: "Mercado Mensal",
      totalAmount: "200.00",
      purchaseDate: "2026-04-10T12:00:00Z",
      paymentMethod: "credit",
      totalInstallments: 2,
      createdAt: "2026-04-10T12:00:00Z",
      updatedAt: "2026-04-10T12:00:00Z",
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
          amount: "100.00",
          dueDate: "2026-05-05T12:00:00Z",
          billingMonth: 5,
          billingYear: 2026,
          createdAt: "",
          updatedAt: "",
          splits: [
            {
              id: "sp-1",
              installmentId: "inst-1",
              personId: null,
              amount: "100.00",
              isPaid: false,
              createdAt: "",
              updatedAt: "",
            },
          ],
        },
      ],
    },
    {
      id: "pur-2",
      userId: "user-1",
      creditCardId: null,
      description: "Padaria",
      totalAmount: "25.00",
      purchaseDate: "2026-04-11T12:00:00Z",
      paymentMethod: "debit",
      totalInstallments: 1,
      createdAt: "2026-04-11T12:00:00Z",
      updatedAt: "2026-04-11T12:00:00Z",
      installments: [
        {
          id: "inst-2",
          purchaseId: "pur-2",
          installmentNumber: 1,
          amount: "25.00",
          dueDate: "2026-04-11T12:00:00Z",
          billingMonth: 4,
          billingYear: 2026,
          createdAt: "",
          updatedAt: "",
          splits: [
            {
              id: "sp-2",
              installmentId: "inst-2",
              personId: null,
              amount: "25.00",
              isPaid: true,
              createdAt: "",
              updatedAt: "",
            },
          ],
        },
      ],
    },
  ];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const findAllToggleGroups = (node: any, acc: any[] = []): any[] => {
    if (!node || typeof node !== "object") return acc;
    if (Array.isArray(node)) {
      for (const child of node) {
        findAllToggleGroups(child, acc);
      }
      return acc;
    }
    if (node.props?.type === "single" && typeof node.props?.onValueChange === "function") {
      acc.push(node);
    }
    if (node.props?.children) findAllToggleGroups(node.props.children, acc);
    return acc;
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
    jest.spyOn(React, "useMemo").mockImplementation(<T,>(fn: () => T): T => fn());
    jest.spyOn(React, "useCallback").mockImplementation(<T,>(fn: T): T => fn);
    (usePurchases as jest.Mock).mockReturnValue({
      purchases: mockPurchases,
      isLoading: false,
      error: null,
      fetchPurchases: mockFetchPurchases,
      toggleSplitPaid: mockToggleSplitPaid,
    });
  });

  const mockScreenStates = (overrides?: {
    searchQuery?: string;
    statusFilter?: "all" | "open" | "paid";
    groupBy?: "status" | "date" | "card" | "person";
  }) => {
    const setSearchQuery = jest.fn();
    const setStatusFilter = jest.fn();
    const setGroupBy = jest.fn();
    const setIsRefreshing = jest.fn();

    let idx = 0;
    (jest.spyOn(React, "useState") as jest.Mock).mockImplementation(() => {
      idx += 1;
      if (idx === 1) return [overrides?.searchQuery ?? "", setSearchQuery];
      if (idx === 2) return [overrides?.statusFilter ?? "all", setStatusFilter];
      if (idx === 3) return [overrides?.groupBy ?? "status", setGroupBy];
      return [false, setIsRefreshing];
    });

    return { setSearchQuery, setStatusFilter, setGroupBy, setIsRefreshing };
  };

  it("should render all purchases grouped by status by default and navigate to native formSheet on card press", () => {
    mockScreenStates({ groupBy: "status" });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const element: any = PurchasesScreen();
    const flatList = element.props.children[2];

    expect(flatList.props.data.length).toBeGreaterThanOrEqual(2);

    const firstGroupEl = flatList.props.renderItem({ item: flatList.props.data[0] });
    const purchaseCardEl = firstGroupEl.props.children[1].props.children[0];
    purchaseCardEl.props.onPress(mockPurchases[0]);

    expect(router.push).toHaveBeenCalledWith({
      pathname: "/(modals)/purchase-installments",
      params: { id: "pur-1" },
    });
  });

  it("should allow switching grouping criteria and status filter", () => {
    const { setGroupBy, setStatusFilter } = mockScreenStates();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const element: any = PurchasesScreen();
    const flatList = element.props.children[2];
    const headerComponent = flatList.props.ListHeaderComponent;

    const toggleGroups = findAllToggleGroups(headerComponent);
    expect(toggleGroups.length).toBe(2);

    const [statusToggleGroup, groupByToggleGroup] = toggleGroups;

    statusToggleGroup.props.onValueChange("open");
    groupByToggleGroup.props.onValueChange("card");

    expect(setStatusFilter).toHaveBeenCalledWith("open");
    expect(setGroupBy).toHaveBeenCalledWith("card");
  });

  it("should navigate to edit purchase modal when edit action is triggered", () => {
    mockScreenStates();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const element: any = PurchasesScreen();
    const flatList = element.props.children[2];
    const firstGroupEl = flatList.props.renderItem({ item: flatList.props.data[0] });
    const purchaseCardEl = firstGroupEl.props.children[1].props.children[0];
    purchaseCardEl.props.onPressEdit(mockPurchases[0]);

    expect(router.push).toHaveBeenCalledWith({
      pathname: "/(modals)/purchase",
      params: { id: "pur-1" },
    });
  });
});

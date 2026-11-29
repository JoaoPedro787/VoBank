import { OWNER_COLOR, THEME } from "@/shared/constants/colors";
import { PurchaseClient } from "../types/purchases.types";
import { getPurchasePaymentSummary, PurchaseStatusCategory } from "./purchase-status";

export type PurchaseGroupBy = "status" | "date" | "card" | "person";

export interface PurchaseGroup {
  key: string;
  title: string;
  subtitle?: string;
  accentColor?: string;
  statusCategory?: PurchaseStatusCategory;
  count: number;
  totalAmount: number;
  purchases: PurchaseClient[];
}

export interface PurchaseDayGroup {
  dateKey: string;
  title: string;
  formattedDate: string;
  totalAmount: number;
  purchases: PurchaseClient[];
}

const MONTH_NAMES_PT = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export interface GroupPurchasesOptions {
  referenceDate?: Date;
}

/**
 * Agrupa uma lista de compras cronologicamente por dia (do mais recente para o mais antigo),
 * fornecendo rótulos amigáveis ("Hoje", "Ontem" ou data formatada em português)
 * e o somatório total daquele dia.
 */
export function groupPurchasesByDay(
  purchases: PurchaseClient[],
  options?: GroupPurchasesOptions,
): PurchaseDayGroup[] {
  if (!purchases || purchases.length === 0) {
    return [];
  }

  const ref = options?.referenceDate ?? new Date();
  const refYear = ref.getFullYear();
  const refMonth = ref.getMonth();
  const refDay = ref.getDate();

  const todayDate = new Date(refYear, refMonth, refDay);
  const yesterdayDate = new Date(refYear, refMonth, refDay - 1);

  const formatKey = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const todayKey = formatKey(todayDate);
  const yesterdayKey = formatKey(yesterdayDate);

  const groupsMap = new Map<
    string,
    { dateObj: Date; purchases: PurchaseClient[]; totalAmount: number }
  >();

  for (const purchase of purchases) {
    const rawDate = new Date(purchase.purchaseDate);
    const dateObj = isNaN(rawDate.getTime()) ? new Date() : rawDate;

    let y: number;
    let m: number;
    let d: number;

    if (typeof purchase.purchaseDate === "string" && purchase.purchaseDate.includes("T")) {
      y = dateObj.getUTCFullYear();
      m = dateObj.getUTCMonth();
      d = dateObj.getUTCDate();
    } else {
      y = dateObj.getFullYear();
      m = dateObj.getMonth();
      d = dateObj.getDate();
    }

    const key = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const amount = Number(purchase.totalAmount) || 0;

    let group = groupsMap.get(key);
    if (!group) {
      group = {
        dateObj: new Date(y, m, d),
        purchases: [],
        totalAmount: 0,
      };
      groupsMap.set(key, group);
    }

    group.purchases.push(purchase);
    group.totalAmount += amount;
  }

  const sortedKeys = Array.from(groupsMap.keys()).sort((a, b) => b.localeCompare(a));

  return sortedKeys.map((key) => {
    const group = groupsMap.get(key)!;
    const gDate = group.dateObj;
    const gYear = gDate.getFullYear();
    const gMonth = gDate.getMonth();
    const gDay = gDate.getDate();

    let title: string;
    if (key === todayKey) {
      title = "Hoje";
    } else if (key === yesterdayKey) {
      title = "Ontem";
    } else if (gYear === refYear) {
      title = `${gDay} de ${MONTH_NAMES_PT[gMonth]}`;
    } else {
      title = `${gDay} de ${MONTH_NAMES_PT[gMonth]} de ${gYear}`;
    }

    const formattedDate = `${String(gDay).padStart(2, "0")}/${String(gMonth + 1).padStart(2, "0")}/${gYear}`;

    return {
      dateKey: key,
      title,
      formattedDate,
      totalAmount: Math.round(group.totalAmount * 100) / 100,
      purchases: group.purchases,
    };
  });
}

function getPurchaseTimestamp(purchase: PurchaseClient): number {
  const time = new Date(purchase.purchaseDate).getTime();
  return Number.isNaN(time) ? 0 : time;
}

function sortPurchasesRecentFirst(list: PurchaseClient[]): PurchaseClient[] {
  return [...list].sort((a, b) => getPurchaseTimestamp(b) - getPurchaseTimestamp(a));
}

function sumPurchaseAmounts(list: PurchaseClient[]): number {
  const sum = list.reduce((acc, p) => acc + (Number(p.totalAmount) || 0), 0);
  return Math.round(sum * 100) / 100;
}

const STATUS_GROUP_META: Array<{
  category: PurchaseStatusCategory;
  title: string;
  accentColor: string;
}> = [
  { category: "overdue", title: "Vencidas", accentColor: THEME.light.destructive },
  { category: "pending", title: "Pendentes", accentColor: THEME.light.warning },
  { category: "paid", title: "Pagas", accentColor: THEME.light.success },
];

/**
 * Agrupa compras conforme o critério selecionado ("status" | "date" | "card" | "person"),
 * omitindo grupos vazios e preservando ordenação consistente.
 */
export function groupPurchases(
  purchases: PurchaseClient[],
  groupBy: PurchaseGroupBy,
  options?: GroupPurchasesOptions,
): PurchaseGroup[] {
  if (!purchases || purchases.length === 0) {
    return [];
  }

  if (groupBy === "date") {
    return groupPurchasesByDay(purchases, options).map((dayGroup) => ({
      key: dayGroup.dateKey,
      title: dayGroup.title,
      subtitle: dayGroup.formattedDate,
      count: dayGroup.purchases.length,
      totalAmount: dayGroup.totalAmount,
      purchases: sortPurchasesRecentFirst(dayGroup.purchases),
    }));
  }

  if (groupBy === "status") {
    const buckets: Record<PurchaseStatusCategory, PurchaseClient[]> = {
      overdue: [],
      pending: [],
      paid: [],
    };

    for (const purchase of purchases) {
      const summary = getPurchasePaymentSummary(purchase, options?.referenceDate);
      buckets[summary.category].push(purchase);
    }

    return STATUS_GROUP_META.filter((meta) => buckets[meta.category].length > 0).map((meta) => {
      const sorted = sortPurchasesRecentFirst(buckets[meta.category]);
      return {
        key: `status-${meta.category}`,
        title: meta.title,
        accentColor: meta.accentColor,
        statusCategory: meta.category,
        count: sorted.length,
        totalAmount: sumPurchaseAmounts(sorted),
        purchases: sorted,
      };
    });
  }

  if (groupBy === "card") {
    const cardBuckets = new Map<
      string,
      {
        title: string;
        subtitle?: string;
        accentColor: string;
        rank: number;
        items: PurchaseClient[];
      }
    >();

    for (const purchase of purchases) {
      let key: string;
      let title: string;
      let subtitle: string | undefined;
      let accentColor: string;
      let rank: number;

      if (purchase.paymentMethod === "credit" && purchase.creditCard) {
        key = `card-${purchase.creditCard.id}`;
        title = purchase.creditCard.name;
        subtitle = purchase.creditCard.flag.toUpperCase();
        accentColor = purchase.creditCard.color;
        rank = 0;
      } else if (purchase.paymentMethod === "debit") {
        key = "method-debit";
        title = "Débito";
        accentColor = "#10B981";
        rank = 1;
      } else {
        key = "method-cash";
        title = "À Vista";
        accentColor = "#F59E0B";
        rank = 2;
      }

      const existing = cardBuckets.get(key);
      if (existing) {
        existing.items.push(purchase);
      } else {
        cardBuckets.set(key, {
          title,
          subtitle,
          accentColor,
          rank,
          items: [purchase],
        });
      }
    }

    return Array.from(cardBuckets.entries())
      .sort(([, a], [, b]) =>
        a.rank !== b.rank ? a.rank - b.rank : a.title.localeCompare(b.title),
      )
      .map(([key, bucket]) => {
        const sorted = sortPurchasesRecentFirst(bucket.items);
        return {
          key,
          title: bucket.title,
          subtitle: bucket.subtitle,
          accentColor: bucket.accentColor,
          count: sorted.length,
          totalAmount: sumPurchaseAmounts(sorted),
          purchases: sorted,
        };
      });
  }

  // groupBy === "person"
  const personBuckets = new Map<
    string,
    { title: string; accentColor: string; isUser: boolean; items: PurchaseClient[] }
  >();

  const addToPersonBucket = (
    key: string,
    title: string,
    accentColor: string,
    isUser: boolean,
    purchase: PurchaseClient,
  ) => {
    const existing = personBuckets.get(key);
    if (existing) {
      if (!existing.items.some((item) => item.id === purchase.id)) {
        existing.items.push(purchase);
      }
    } else {
      personBuckets.set(key, { title, accentColor, isUser, items: [purchase] });
    }
  };

  for (const purchase of purchases) {
    let foundAnySplit = false;

    if (purchase.installments && purchase.installments.length > 0) {
      for (const inst of purchase.installments) {
        if (!inst.splits || inst.splits.length === 0) continue;
        for (const split of inst.splits) {
          foundAnySplit = true;
          if (!split.personId) {
            addToPersonBucket("person-user", "Você (Titular)", OWNER_COLOR, true, purchase);
          } else if (split.person) {
            addToPersonBucket(
              `person-${split.person.id}`,
              split.person.name,
              split.person.color,
              false,
              purchase,
            );
          } else {
            addToPersonBucket(
              `person-${split.personId}`,
              "Participante",
              "#71717a",
              false,
              purchase,
            );
          }
        }
      }
    }

    if (!foundAnySplit) {
      addToPersonBucket("person-user", "Você (Titular)", OWNER_COLOR, true, purchase);
    }
  }

  return Array.from(personBuckets.entries())
    .sort(([, a], [, b]) => {
      if (a.isUser !== b.isUser) return a.isUser ? -1 : 1;
      return a.title.localeCompare(b.title);
    })
    .map(([key, bucket]) => {
      const sorted = sortPurchasesRecentFirst(bucket.items);
      return {
        key,
        title: bucket.title,
        accentColor: bucket.accentColor,
        count: sorted.length,
        totalAmount: sumPurchaseAmounts(sorted),
        purchases: sorted,
      };
    });
}

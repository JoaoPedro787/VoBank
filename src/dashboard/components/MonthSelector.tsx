import * as React from "react";
import { Pressable, View } from "react-native";
import { CalendarBlank, CaretLeft, CaretRight } from "phosphor-react-native";
import { MonthYearPicker } from "@/shared/components/MonthYearPicker";
import { Button } from "@/shared/components/ui/button";
import { Icon } from "@/shared/components/ui/icon";
import { Text } from "@/shared/components/ui/text";

export interface MonthSelectorProps {
  month: number;
  year: number;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectMonthYear?: (month: number, year: number) => void;
}

const MONTH_NAMES = [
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

export function MonthSelector({
  month,
  year,
  onPrevMonth,
  onNextMonth,
  onSelectMonthYear,
}: MonthSelectorProps) {
  const [isPickerOpen, setIsPickerOpen] = React.useState(false);
  const monthName = MONTH_NAMES[month - 1] || "";

  return (
    <>
      <View className="flex-row items-center justify-between rounded-2xl border border-border bg-card px-3.5 py-2.5">
        <Button
          variant="secondary"
          size="icon"
          onPress={onPrevMonth}
          className="h-8 w-8 rounded-xl bg-background/70"
          accessibilityLabel="Mês anterior"
        >
          <Icon as={CaretLeft} size={18} className="text-primary" />
        </Button>

        <Pressable
          onPress={() => setIsPickerOpen(true)}
          className="flex-row items-center gap-2 rounded-lg px-2 py-1 active:opacity-70"
          accessibilityRole="button"
          accessibilityLabel={`Selecionar período, atualmente ${monthName} de ${year}`}
          testID="month-selector-title-button"
        >
          <View className="h-7 w-7 items-center justify-center rounded-lg bg-primary/15">
            <Icon as={CalendarBlank} size={15} className="text-primary" />
          </View>
          <Text variant="h4" className="text-base tracking-tight">
            {monthName} {year}
          </Text>
        </Pressable>

        <Button
          variant="secondary"
          size="icon"
          onPress={onNextMonth}
          className="h-8 w-8 rounded-xl bg-background/70"
          accessibilityLabel="Próximo mês"
        >
          <Icon as={CaretRight} size={18} className="text-primary" />
        </Button>
      </View>

      <MonthYearPicker
        visible={isPickerOpen}
        month={month}
        year={year}
        onSelect={(selectedMonth, selectedYear) => {
          onSelectMonthYear?.(selectedMonth, selectedYear);
        }}
        onClose={() => setIsPickerOpen(false)}
        title="Selecionar Mês e Ano"
        testID="month-selector-date-picker"
      />
    </>
  );
}

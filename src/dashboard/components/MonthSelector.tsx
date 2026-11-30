import * as React from "react";
import { Pressable, View } from "react-native";
import { CalendarBlank, CaretLeft, CaretRight } from "phosphor-react-native";
import { MonthYearPicker } from "@/shared/components/MonthYearPicker";
import { Icon } from "@/shared/components/ui/icon";
import { Text } from "@/shared/components/ui/text";
import { hapticFeedback } from "@/shared/utils/haptics";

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
      <View className="flex-row items-center justify-between rounded-full border border-border bg-card p-1.5">
        <Pressable
          onPress={() => {
            void hapticFeedback.selection();
            onPrevMonth();
          }}
          accessibilityRole="button"
          accessibilityLabel="Mês anterior"
          className="h-9 w-9 items-center justify-center rounded-full bg-secondary active:scale-95 active:opacity-80"
        >
          <Icon as={CaretLeft} size={16} weight="bold" className="text-foreground" />
        </Pressable>

        <Pressable
          onPress={() => {
            void hapticFeedback.selection();
            setIsPickerOpen(true);
          }}
          className="flex-1 flex-row items-center justify-center gap-2 rounded-full px-3 py-1.5 active:opacity-70"
          accessibilityRole="button"
          accessibilityLabel={`Selecionar período, atualmente ${monthName} de ${year}`}
          testID="month-selector-title-button"
        >
          <Icon as={CalendarBlank} size={15} weight="duotone" className="text-primary" />
          <Text className="font-heading text-[15px] tracking-tight text-foreground">
            {monthName} {year}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            void hapticFeedback.selection();
            onNextMonth();
          }}
          accessibilityRole="button"
          accessibilityLabel="Próximo mês"
          className="h-9 w-9 items-center justify-center rounded-full bg-secondary active:scale-95 active:opacity-80"
        >
          <Icon as={CaretRight} size={16} weight="bold" className="text-foreground" />
        </Pressable>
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

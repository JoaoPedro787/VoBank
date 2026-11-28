import * as React from "react";
import { Pressable, View } from "react-native";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { Button } from "@/shared/components/ui/button";
import { Icon } from "@/shared/components/ui/icon";
import { Text } from "@/shared/components/ui/text";
import { cn } from "@/shared/lib/utils";
import { hapticFeedback } from "@/shared/utils/haptics";

export const WEEKDAY_LABELS_PT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"] as const;

export const MONTH_NAMES_PT = [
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
] as const;

export interface CalendarDayCell {
  date: Date;
  day: number;
  monthIndex: number;
  year: number;
  isCurrentMonth: boolean;
}

export function isSameCalendarDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function toDayStartTimestamp(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export function isDateDisabled(date: Date, minimumDate?: Date, maximumDate?: Date): boolean {
  const ts = toDayStartTimestamp(date);
  if (minimumDate && ts < toDayStartTimestamp(minimumDate)) {
    return true;
  }
  if (maximumDate && ts > toDayStartTimestamp(maximumDate)) {
    return true;
  }
  return false;
}

/**
 * Gera uma grade 6x7 (42 células) para o mês e ano informados, iniciando no domingo.
 */
export function buildMonthCalendarGrid(year: number, monthIndex: number): CalendarDayCell[][] {
  const firstDayOfMonth = new Date(year, monthIndex, 1);
  const startWeekday = firstDayOfMonth.getDay();

  const weeks: CalendarDayCell[][] = [];
  let offset = -startWeekday;

  for (let weekIdx = 0; weekIdx < 6; weekIdx++) {
    const row: CalendarDayCell[] = [];
    for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
      const cellDate = new Date(year, monthIndex, 1 + offset);
      row.push({
        date: cellDate,
        day: cellDate.getDate(),
        monthIndex: cellDate.getMonth(),
        year: cellDate.getFullYear(),
        isCurrentMonth: cellDate.getMonth() === monthIndex && cellDate.getFullYear() === year,
      });
      offset += 1;
    }
    weeks.push(row);
  }

  return weeks;
}

export interface CalendarProps {
  value: Date;
  onChange: (date: Date) => void;
  minimumDate?: Date;
  maximumDate?: Date;
  testID?: string;
}

export function Calendar({
  value,
  onChange,
  minimumDate,
  maximumDate,
  testID = "calendar",
}: CalendarProps) {
  const validValue = React.useMemo(
    () => (Number.isNaN(value.getTime()) ? new Date() : value),
    [value],
  );

  const [viewYear, setViewYear] = React.useState(validValue.getFullYear());
  const [viewMonth, setViewMonth] = React.useState(validValue.getMonth());

  React.useEffect(() => {
    setViewYear(validValue.getFullYear());
    setViewMonth(validValue.getMonth());
  }, [validValue]);

  const today = React.useMemo(() => new Date(), []);
  const weeks = React.useMemo(
    () => buildMonthCalendarGrid(viewYear, viewMonth),
    [viewYear, viewMonth],
  );

  const handlePrevMonth = () => {
    void hapticFeedback.selection();
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    void hapticFeedback.selection();
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectToday = () => {
    void hapticFeedback.selection();
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    if (!isDateDisabled(now, minimumDate, maximumDate)) {
      onChange(now);
    }
  };

  return (
    <View className="w-full gap-3" testID={testID}>
      {/* Navegação Mês / Ano */}
      <View className="flex-row items-center justify-between gap-2">
        <Button
          variant="secondary"
          size="icon"
          onPress={handlePrevMonth}
          accessibilityLabel="Mês anterior"
          testID={`${testID}-prev-month`}
          className="h-9 w-9"
        >
          <Icon as={ChevronLeft} size={18} className="text-foreground" />
        </Button>

        <View className="flex-1 flex-row items-center justify-center gap-2">
          <Text variant="h4" className="text-center" testID={`${testID}-month-label`}>
            {MONTH_NAMES_PT[viewMonth]} {viewYear}
          </Text>
          <Button
            variant="outline"
            size="sm"
            onPress={handleSelectToday}
            accessibilityLabel="Ir para hoje"
            testID={`${testID}-today-button`}
            className="h-7 rounded-lg px-2"
          >
            <Text className="font-sans-semibold text-xs text-primary">Hoje</Text>
          </Button>
        </View>

        <Button
          variant="secondary"
          size="icon"
          onPress={handleNextMonth}
          accessibilityLabel="Próximo mês"
          testID={`${testID}-next-month`}
          className="h-9 w-9"
        >
          <Icon as={ChevronRight} size={18} className="text-foreground" />
        </Button>
      </View>

      {/* Cabeçalho dos dias da semana */}
      <View className="flex-row">
        {WEEKDAY_LABELS_PT.map((label) => (
          <View key={label} className="flex-1 items-center py-1">
            <Text variant="muted" className="font-sans-semibold text-[11px] uppercase">
              {label}
            </Text>
          </View>
        ))}
      </View>

      {/* Grade de dias */}
      <View className="gap-1">
        {weeks.map((week, weekIndex) => (
          <View key={`week-${weekIndex}`} className="flex-row">
            {week.map((cell) => {
              const isSelected = isSameCalendarDay(cell.date, validValue);
              const isToday = isSameCalendarDay(cell.date, today);
              const disabled = isDateDisabled(cell.date, minimumDate, maximumDate);

              return (
                <Pressable
                  key={`${cell.year}-${cell.monthIndex}-${cell.day}`}
                  disabled={disabled}
                  onPress={() => {
                    void hapticFeedback.selection();
                    onChange(cell.date);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`${cell.day} de ${MONTH_NAMES_PT[cell.monthIndex]} de ${cell.year}`}
                  accessibilityState={{ selected: isSelected, disabled }}
                  testID={`${testID}-day-${cell.year}-${cell.monthIndex + 1}-${cell.day}`}
                  className={cn(
                    "mx-0.5 h-10 flex-1 items-center justify-center rounded-xl",
                    isSelected && "bg-primary",
                    !isSelected && isToday && "border border-primary bg-accent/50",
                    !isSelected && !isToday && "active:bg-accent",
                    !cell.isCurrentMonth && !isSelected && "opacity-40",
                    disabled && "opacity-25",
                  )}
                >
                  <Text
                    className={cn(
                      "font-sans-medium text-sm tabular-nums",
                      isSelected
                        ? "font-sans-bold text-primary-foreground"
                        : isToday
                          ? "font-sans-bold text-primary"
                          : "text-foreground",
                    )}
                  >
                    {cell.day}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

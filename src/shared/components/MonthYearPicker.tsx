import * as React from "react";
import { Pressable, View } from "react-native";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Icon } from "@/shared/components/ui/icon";
import { Text } from "@/shared/components/ui/text";
import { cn } from "@/shared/lib/utils";
import { hapticFeedback } from "@/shared/utils/haptics";

export const MONTH_SHORT_NAMES_PT = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
] as const;

export interface MonthYearPickerProps {
  /** Mês selecionado (1 a 12) */
  month: number;
  /** Ano selecionado */
  year: number;
  /** Callback acionado ao confirmar mês e ano */
  onSelect: (month: number, year: number) => void;
  /** Estado de visibilidade quando exibido em diálogo */
  visible?: boolean;
  /** Callback acionado ao fechar/cancelar */
  onClose?: () => void;
  /** Título exibido no cabeçalho do diálogo */
  title?: string;
  /** Identificador para testes */
  testID?: string;
}

export function MonthYearPicker({
  month,
  year,
  onSelect,
  visible,
  onClose,
  title = "Selecionar Mês e Ano",
  testID = "month-year-picker",
}: MonthYearPickerProps) {
  const [draftMonth, setDraftMonth] = React.useState(month);
  const [draftYear, setDraftYear] = React.useState(year);

  React.useEffect(() => {
    setDraftMonth(month);
    setDraftYear(year);
  }, [month, year, visible]);

  const handleSelectCurrentMonth = () => {
    void hapticFeedback.selection();
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();
    setDraftMonth(currentMonth);
    setDraftYear(currentYear);
    if (visible === undefined) {
      onSelect(currentMonth, currentYear);
    }
  };

  const handleConfirm = () => {
    void hapticFeedback.selection();
    onSelect(draftMonth, draftYear);
    onClose?.();
  };

  const handleCancel = () => {
    void hapticFeedback.selection();
    onClose?.();
  };

  const monthRows = [
    MONTH_SHORT_NAMES_PT.slice(0, 4),
    MONTH_SHORT_NAMES_PT.slice(4, 8),
    MONTH_SHORT_NAMES_PT.slice(8, 12),
  ];

  const gridContent = (
    <View className="w-full gap-4">
      {/* Navegação de Ano */}
      <View className="flex-row items-center justify-between gap-2">
        <Button
          variant="secondary"
          size="icon"
          onPress={() => {
            void hapticFeedback.selection();
            setDraftYear((y) => y - 1);
          }}
          accessibilityLabel="Ano anterior"
          testID={`${testID}-prev-year`}
          className="h-9 w-9"
        >
          <Icon as={ChevronLeft} size={18} className="text-foreground" />
        </Button>

        <View className="flex-1 flex-row items-center justify-center gap-2">
          <Text variant="h3" className="tabular-nums" testID={`${testID}-year-label`}>
            {draftYear}
          </Text>
          <Button
            variant="outline"
            size="sm"
            onPress={handleSelectCurrentMonth}
            accessibilityLabel="Selecionar mês atual"
            testID={`${testID}-current-month-button`}
            className="h-7 rounded-lg px-2.5"
          >
            <Text className="font-sans-semibold text-xs text-primary">Mês atual</Text>
          </Button>
        </View>

        <Button
          variant="secondary"
          size="icon"
          onPress={() => {
            void hapticFeedback.selection();
            setDraftYear((y) => y + 1);
          }}
          accessibilityLabel="Próximo ano"
          testID={`${testID}-next-year`}
          className="h-9 w-9"
        >
          <Icon as={ChevronRight} size={18} className="text-foreground" />
        </Button>
      </View>

      {/* Grade 3x4 de Meses (sem dias) */}
      <View className="gap-2">
        {monthRows.map((row, rowIdx) => (
          <View key={`month-row-${rowIdx}`} className="flex-row gap-2">
            {row.map((shortName, colIdx) => {
              const monthNumber = rowIdx * 4 + colIdx + 1;
              const isSelected = draftMonth === monthNumber;

              return (
                <Pressable
                  key={shortName}
                  onPress={() => {
                    void hapticFeedback.selection();
                    setDraftMonth(monthNumber);
                    if (visible === undefined) {
                      onSelect(monthNumber, draftYear);
                    }
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`${shortName} de ${draftYear}`}
                  accessibilityState={{ selected: isSelected }}
                  testID={`${testID}-month-${monthNumber}`}
                  className={cn(
                    "h-11 flex-1 items-center justify-center rounded-xl border",
                    isSelected
                      ? "border-primary bg-primary"
                      : "border-border bg-background active:bg-accent",
                  )}
                >
                  <Text
                    className={cn(
                      "font-sans-semibold text-sm",
                      isSelected ? "text-primary-foreground" : "text-foreground",
                    )}
                  >
                    {shortName}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );

  if (visible === undefined) {
    return (
      <View className="w-full" testID={testID}>
        {gridContent}
      </View>
    );
  }

  if (!visible) return null;

  return (
    <Dialog
      open={visible}
      onOpenChange={(open) => {
        if (!open) {
          handleCancel();
        }
      }}
    >
      <DialogContent testID={testID}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        {gridContent}

        <DialogFooter className="mt-2">
          <Button
            variant="secondary"
            onPress={handleCancel}
            className="flex-1"
            testID={`${testID}-cancel-button`}
          >
            <Text>Cancelar</Text>
          </Button>
          <Button
            variant="default"
            onPress={handleConfirm}
            className="flex-1"
            testID={`${testID}-confirm-button`}
          >
            <Text>Confirmar</Text>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

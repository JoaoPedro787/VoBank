import * as React from "react";
import { Calendar } from "@/shared/components/Calendar";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Text } from "@/shared/components/ui/text";
import { hapticFeedback } from "@/shared/utils/haptics";

export interface DatePickerProps {
  /** Valor da data selecionada */
  value: Date;
  /** Callback acionado ao alterar ou confirmar uma nova data */
  onChange: (date: Date) => void;
  /** Estado de visibilidade quando utilizado como diálogo/modal */
  visible?: boolean;
  /** Callback acionado ao fechar ou dispensar o seletor */
  onClose?: () => void;
  /** Modo de compatibilidade */
  mode?: "date" | "time" | "datetime";
  /** Data mínima selecionável */
  minimumDate?: Date;
  /** Data máxima selecionável */
  maximumDate?: Date;
  /** Título exibido no cabeçalho do diálogo */
  title?: string;
  /** Estilo de exibição visual (compatibilidade) */
  display?: "default" | "spinner" | "compact" | "inline";
  /** Identificador para testes automatizados */
  testID?: string;
}

export function DatePicker({
  value,
  onChange,
  visible,
  onClose,
  minimumDate,
  maximumDate,
  title = "Selecionar Data",
  testID = "date-picker",
}: DatePickerProps) {
  const [tempDate, setTempDate] = React.useState<Date>(value);

  React.useEffect(() => {
    setTempDate(value);
  }, [value, visible]);

  if (visible === undefined) {
    return (
      <Calendar
        value={value}
        onChange={onChange}
        minimumDate={minimumDate}
        maximumDate={maximumDate}
        testID={testID}
      />
    );
  }

  if (!visible) return null;

  const handleConfirm = () => {
    void hapticFeedback.selection();
    onChange(tempDate);
    onClose?.();
  };

  const handleCancel = () => {
    void hapticFeedback.selection();
    onClose?.();
  };

  return (
    <Dialog
      open={visible}
      onOpenChange={(open) => {
        if (!open) {
          handleCancel();
        }
      }}
    >
      <DialogContent testID={`${testID}-modal`}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <Calendar
          value={tempDate}
          onChange={setTempDate}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          testID={testID}
        />

        <DialogFooter className="mt-2">
          <Button
            variant="secondary"
            onPress={handleCancel}
            className="flex-1"
            accessibilityLabel="Cancelar"
            testID={`${testID}-cancel-button`}
          >
            <Text>Cancelar</Text>
          </Button>
          <Button
            variant="default"
            onPress={handleConfirm}
            className="flex-1"
            accessibilityLabel="Confirmar data selecionada"
            testID={`${testID}-confirm-button`}
          >
            <Text>Confirmar</Text>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

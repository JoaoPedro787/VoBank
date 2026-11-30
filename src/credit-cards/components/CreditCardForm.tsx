import * as React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { Check, WarningCircle } from "phosphor-react-native";
import { CreditCardVisual } from "@/credit-cards/components/CreditCardVisual";
import { FormField } from "@/shared/components/FormField";
import { ModalSheet } from "@/shared/components/ModalSheet";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Button } from "@/shared/components/ui/button";
import { Icon } from "@/shared/components/ui/icon";
import { Label } from "@/shared/components/ui/label";
import { Text } from "@/shared/components/ui/text";
import { ToggleGroup, ToggleGroupItem } from "@/shared/components/ui/toggle-group";
import { PRESET_COLORS } from "@/shared/constants/colors";
import { cn } from "@/shared/lib/utils";
import { CreateCreditCardData, CreditCard } from "../types/credit-cards.types";

export interface CreditCardFormProps {
  cardToEdit?: CreditCard | null;
  onSave: (data: CreateCreditCardData) => Promise<void>;
  onCancel?: () => void;
}

const FLAGS = ["Mastercard", "Visa", "Elo", "Hipercard", "Outro"];

export function CreditCardForm({ cardToEdit, onSave, onCancel }: CreditCardFormProps) {
  const [name, setName] = React.useState(cardToEdit?.name || "");
  const [flag, setFlag] = React.useState(cardToEdit?.flag || "Mastercard");
  const [color, setColor] = React.useState(cardToEdit?.color || PRESET_COLORS[2] || "#8A05BE");
  const [closingDay, setClosingDay] = React.useState(
    cardToEdit?.closingDay ? String(cardToEdit.closingDay) : "25",
  );
  const [dueDay, setDueDay] = React.useState(cardToEdit?.dueDay ? String(cardToEdit.dueDay) : "5");
  const [limit, setLimit] = React.useState(cardToEdit?.limit ? String(cardToEdit.limit) : "");
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (cardToEdit) {
      setName(cardToEdit.name);
      setFlag(cardToEdit.flag || "Mastercard");
      setColor(cardToEdit.color);
      setClosingDay(String(cardToEdit.closingDay));
      setDueDay(String(cardToEdit.dueDay));
      setLimit(cardToEdit.limit ? String(cardToEdit.limit) : "");
    } else {
      setName("");
      setFlag("Mastercard");
      setColor(PRESET_COLORS[2] || "#8A05BE");
      setClosingDay("25");
      setDueDay("5");
      setLimit("");
    }
    setError(null);
  }, [cardToEdit]);

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("O nome do cartão é obrigatório");
      return;
    }

    const parsedClosing = parseInt(closingDay, 10);
    const parsedDue = parseInt(dueDay, 10);

    if (isNaN(parsedClosing) || parsedClosing < 1 || parsedClosing > 31) {
      setError("O dia de fechamento deve ser entre 1 e 31");
      return;
    }

    if (isNaN(parsedDue) || parsedDue < 1 || parsedDue > 31) {
      setError("O dia de vencimento deve ser entre 1 e 31");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const data: CreateCreditCardData = {
        name: name.trim(),
        flag,
        color,
        closingDay: parsedClosing,
        dueDay: parsedDue,
        limit: limit.trim() ? parseFloat(limit.replace(",", ".")) : undefined,
      };

      await onSave(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro ao salvar cartão";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <ModalSheet.Body>
        {/* Preview do Cartão */}
        <CreditCardVisual
          name={name}
          flag={flag}
          color={color}
          closingDay={closingDay}
          dueDay={dueDay}
          limit={limit}
          compact
        />

        {error ? (
          <Alert variant="destructive" icon={WarningCircle}>
            <AlertDescription className="font-sans-medium">{error}</AlertDescription>
          </Alert>
        ) : null}

        <FormField
          label="Nome do Cartão"
          placeholder="Ex: Nubank, Itaú Click, Inter..."
          value={name}
          onChangeText={setName}
        />

        <View className="gap-2">
          <Label>Bandeira / Instituição</Label>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <ToggleGroup
              type="single"
              value={flag}
              onValueChange={(val) => {
                if (val) setFlag(val);
              }}
              className="py-0.5"
            >
              {FLAGS.map((f) => (
                <ToggleGroupItem key={f} value={f} size="sm" className="px-3.5">
                  <Text>{f}</Text>
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </ScrollView>
        </View>

        <View className="gap-2">
          <Label>Cor do Cartão</Label>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="py-1">
            <View className="flex-row gap-3 px-1">
              {PRESET_COLORS.map((preset) => {
                const isSelected = color.toUpperCase() === preset.toUpperCase();
                return (
                  <Pressable
                    key={preset}
                    onPress={() => setColor(preset)}
                    accessibilityRole="button"
                    accessibilityLabel={`Selecionar cor ${preset}`}
                    accessibilityState={{ selected: isSelected }}
                    className={cn(
                      "h-9 w-9 items-center justify-center rounded-full border-2 active:scale-95",
                      isSelected ? "scale-110 border-primary" : "border-transparent",
                    )}
                    style={{ backgroundColor: preset }}
                  >
                    {isSelected ? <Icon as={Check} size={16} className="text-white" /> : null}
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </View>

        <View className="flex-row gap-3">
          <View className="flex-1">
            <FormField
              label="Dia Fechamento"
              placeholder="1 a 31"
              keyboardType="numeric"
              maxLength={2}
              value={closingDay}
              onChangeText={setClosingDay}
            />
          </View>
          <View className="flex-1">
            <FormField
              label="Dia Vencimento"
              placeholder="1 a 31"
              keyboardType="numeric"
              maxLength={2}
              value={dueDay}
              onChangeText={setDueDay}
            />
          </View>
        </View>

        <FormField
          label="Limite Total (R$) - Opcional"
          placeholder="Ex: 5000,00"
          keyboardType="numeric"
          value={limit}
          onChangeText={setLimit}
        />
      </ModalSheet.Body>

      <ModalSheet.Footer>
        {onCancel ? (
          <Button variant="secondary" className="flex-1" onPress={onCancel} disabled={isSubmitting}>
            <Text>Cancelar</Text>
          </Button>
        ) : null}
        <Button variant="default" className="flex-1" loading={isSubmitting} onPress={handleSubmit}>
          <Text>{cardToEdit ? "Salvar Alterações" : "Criar Cartão"}</Text>
        </Button>
      </ModalSheet.Footer>
    </>
  );
}

import * as React from "react";
import { Pressable, View } from "react-native";
import { WarningCircle, CalendarBlank, Info, Lock, Trash, Users } from "phosphor-react-native";
import { CreditCard } from "@/credit-cards/types/credit-cards.types";
import { Person } from "@/people/types/people.types";
import { DatePicker } from "@/shared/components/DatePicker";
import { DeleteConfirmationDialog } from "@/shared/components/DeleteConfirmationDialog";
import { FormField } from "@/shared/components/FormField";
import { ModalSheet } from "@/shared/components/ModalSheet";
import { Switch } from "@/shared/components/Switch";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { Icon } from "@/shared/components/ui/icon";
import { Input } from "@/shared/components/ui/input";
import { Separator } from "@/shared/components/ui/separator";
import { Text } from "@/shared/components/ui/text";
import { ToggleGroup, ToggleGroupItem } from "@/shared/components/ui/toggle-group";
import { CreateSplitData, PurchaseClient, UpdatePurchaseData } from "../types/purchases.types";
import {
  formatDateBR,
  getTodayBR,
  getYesterdayBR,
  maskDateBR,
  parseDateBR,
} from "../utils/purchase-date";

export interface EditPurchaseFormProps {
  purchase: PurchaseClient;
  cards?: CreditCard[];
  people: Person[];
  onSave: (id: string, data: UpdatePurchaseData) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  onCancel?: () => void;
}

export function EditPurchaseForm({
  purchase,
  cards = [],
  people,
  onSave,
  onDelete,
  onCancel,
}: EditPurchaseFormProps) {
  const [description, setDescription] = React.useState(purchase.description);
  const [purchaseDateStr, setPurchaseDateStr] = React.useState(formatDateBR(purchase.purchaseDate));
  const [isDatePickerOpen, setIsDatePickerOpen] = React.useState(false);

  // Rachar compras
  const [isSplitting, setIsSplitting] = React.useState(false);
  const [splitMode, setSplitMode] = React.useState<"percentage" | "amount">("percentage");
  const [personSplits, setPersonSplits] = React.useState<Record<string, string>>({});

  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);

  // Inicializar estado a partir da compra
  React.useEffect(() => {
    setDescription(purchase.description);
    setPurchaseDateStr(formatDateBR(purchase.purchaseDate));
    setShowDeleteConfirm(false);
    setError(null);

    const splitsMap: Record<string, string> = {};
    let hasPersonSplits = false;
    let detectedMode: "percentage" | "amount" = "percentage";

    if (purchase.installments && purchase.installments.length > 0) {
      const firstInst = purchase.installments[0];
      const nonOwnerSplits = firstInst.splits.filter((s) => s.personId);

      if (nonOwnerSplits.length > 0) {
        hasPersonSplits = true;
        const hasPercentages = nonOwnerSplits.some(
          (s) => s.percentage != null && Number(s.percentage) > 0,
        );
        detectedMode = hasPercentages ? "percentage" : "amount";

        for (const split of nonOwnerSplits) {
          if (split.personId) {
            if (hasPercentages && split.percentage) {
              splitsMap[split.personId] = String(Number(split.percentage));
            } else {
              const totalForPerson = purchase.installments.reduce((sum, inst) => {
                const sp = inst.splits.find((s) => s.personId === split.personId);
                return sum + (sp ? Number(sp.amount) : 0);
              }, 0);
              splitsMap[split.personId] = totalForPerson.toFixed(2).replace(".", ",");
            }
          }
        }
      }
    }

    setIsSplitting(hasPersonSplits);
    setSplitMode(detectedMode);
    setPersonSplits(splitsMap);
  }, [purchase]);

  const effectivePurchaseDate = React.useMemo(() => {
    if (!purchaseDateStr.trim()) return new Date();
    const parsed = parseDateBR(purchaseDateStr);
    return parsed ?? new Date();
  }, [purchaseDateStr]);

  const numericTotalAmount = Number(purchase.totalAmount) || 0;

  const associatedCard =
    purchase.creditCard ?? cards.find((c) => c.id === purchase.creditCardId) ?? null;

  const handlePersonSplitChange = (personId: string, val: string) => {
    setPersonSplits((prev) => ({
      ...prev,
      [personId]: val,
    }));
  };

  const handleSubmit = async () => {
    if (!description.trim()) {
      setError("Informe a descrição da compra");
      return;
    }

    let parsedDate: Date | undefined;
    if (purchaseDateStr.trim()) {
      const parsed = parseDateBR(purchaseDateStr);
      if (!parsed) {
        setError("Data da compra inválida. Use o formato DD/MM/AAAA");
        return;
      }
      parsedDate = parsed;
    }

    let finalSplits: CreateSplitData[] | undefined;

    if (isSplitting) {
      finalSplits = [];
      let totalFriendAssigned = 0;

      for (const person of people) {
        const rawVal = personSplits[person.id];
        if (rawVal) {
          const parsed = parseFloat(rawVal.replace(",", "."));
          if (!isNaN(parsed) && parsed > 0) {
            totalFriendAssigned += parsed;
            if (splitMode === "percentage") {
              finalSplits.push({ personId: person.id, percentage: parsed });
            } else {
              finalSplits.push({ personId: person.id, amount: parsed });
            }
          }
        }
      }

      if (splitMode === "percentage" && totalFriendAssigned > 100) {
        setError("A soma das porcentagens ultrapassa 100%");
        return;
      }

      if (splitMode === "amount" && totalFriendAssigned > numericTotalAmount) {
        setError("A soma dos valores ultrapassa o total da compra");
        return;
      }
    } else {
      finalSplits = [];
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onSave(purchase.id, {
        description: description.trim(),
        purchaseDate: parsedDate,
        splits: finalSplits,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro ao atualizar compra";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    setIsDeleting(true);
    setError(null);

    try {
      await onDelete(purchase.id);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro ao excluir compra";
      setError(message);
      setIsDeleting(false);
    }
  };

  return (
    <>
      <ModalSheet.Body>
        {error ? (
          <Alert variant="destructive" icon={WarningCircle}>
            <AlertDescription className="font-sans-medium">{error}</AlertDescription>
          </Alert>
        ) : null}

        {/* Informações Estruturais Bloqueadas (somente leitura) */}
        <Card className="gap-2.5 p-3.5">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-1.5">
              <Icon as={Lock} size={13} className="text-muted-foreground" />
              <Text variant="muted" className="font-sans-semibold text-xs uppercase tracking-wider">
                Dados Bloqueados
              </Text>
            </View>
            <Badge variant="outline">
              <Text>
                {purchase.paymentMethod === "credit"
                  ? "Crédito"
                  : purchase.paymentMethod === "debit"
                    ? "Débito"
                    : "À Vista"}
              </Text>
            </Badge>
          </View>

          <View className="flex-row items-center justify-between pt-1">
            <View>
              <Text variant="muted" className="text-xs">
                Valor Total
              </Text>
              <Text variant="h4" className="text-lg tabular-nums">
                R${" "}
                {numericTotalAmount.toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>
            </View>

            <View className="items-end">
              <Text variant="muted" className="text-xs">
                Parcelas
              </Text>
              <Text className="font-sans-semibold text-sm text-foreground tabular-nums">
                {purchase.totalInstallments}x
              </Text>
            </View>
          </View>

          {associatedCard ? (
            <>
              <Separator />
              <View className="flex-row items-center gap-2">
                <View
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: associatedCard.color }}
                />
                <Text variant="muted" className="font-sans-medium text-xs">
                  {associatedCard.name} ({associatedCard.flag})
                </Text>
              </View>
            </>
          ) : null}

          <View className="flex-row items-center gap-1.5 pt-0.5">
            <Icon as={Info} size={12} className="text-muted-foreground" />
            <Text variant="muted" className="flex-1 text-[11px] italic">
              Valor, forma de pagamento e parcelas não podem ser alterados após criação.
            </Text>
          </View>
        </Card>

        {/* Descrição (Editável) */}
        <FormField
          label="Descrição da Compra"
          placeholder="Ex: Supermercado, Cinema, Notebook..."
          value={description}
          onChangeText={setDescription}
        />

        {/* Data da Compra (Editável) */}
        <View className="gap-1.5">
          <View className="flex-row items-center justify-between">
            <Pressable
              onPress={() => setIsDatePickerOpen(true)}
              className="flex-row items-center gap-1.5 active:opacity-70"
              accessibilityRole="button"
              accessibilityLabel="Selecionar data da compra no calendário"
            >
              <Icon as={CalendarBlank} size={14} className="text-primary" />
              <Text className="font-sans-medium text-sm text-foreground">Data da Compra</Text>
            </Pressable>
            <View className="flex-row gap-1.5">
              <Button
                variant="outline"
                size="sm"
                onPress={() => setPurchaseDateStr(getTodayBR())}
                className="h-7 rounded-lg px-2.5"
              >
                <Text className="text-xs">Hoje</Text>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onPress={() => setPurchaseDateStr(getYesterdayBR())}
                className="h-7 rounded-lg px-2.5"
              >
                <Text className="text-xs">Ontem</Text>
              </Button>
            </View>
          </View>
          <FormField
            placeholder="DD/MM/AAAA"
            keyboardType="number-pad"
            maxLength={10}
            value={purchaseDateStr}
            onChangeText={(val) => setPurchaseDateStr(maskDateBR(val))}
            rightIcon={
              <Pressable
                onPress={() => setIsDatePickerOpen(true)}
                className="items-center justify-center p-1 active:opacity-70"
                accessibilityRole="button"
                accessibilityLabel="Abrir calendário"
                testID="open-edit-purchase-date-picker-button"
              >
                <Icon as={CalendarBlank} size={18} className="text-primary" />
              </Pressable>
            }
          />
        </View>

        <DatePicker
          visible={isDatePickerOpen}
          value={effectivePurchaseDate}
          onChange={(selected) => setPurchaseDateStr(formatDateBR(selected))}
          onClose={() => setIsDatePickerOpen(false)}
          title="Data da Compra"
          testID="edit-purchase-date-picker"
        />

        {/* Rachar Compras (Editável) */}
        <View className="gap-3 rounded-2xl border border-border bg-card/50 p-3.5">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <Icon as={Users} size={18} className="text-primary" />
              <Text className="font-sans-semibold text-sm text-foreground">
                Rachar com Outras Pessoas
              </Text>
            </View>
            <Switch
              value={isSplitting}
              onValueChange={setIsSplitting}
              testID="edit-split-purchase-switch"
            />
          </View>

          {isSplitting ? (
            <View className="gap-3 pt-1">
              <ToggleGroup
                type="single"
                variant="outline"
                value={splitMode}
                onValueChange={(val) => {
                  if (val) setSplitMode(val as "percentage" | "amount");
                }}
                className="gap-2"
              >
                <ToggleGroupItem value="percentage" size="sm" className="flex-1">
                  <Text>Porcentagem (%)</Text>
                </ToggleGroupItem>
                <ToggleGroupItem value="amount" size="sm" className="flex-1">
                  <Text>Valor Fixo (R$)</Text>
                </ToggleGroupItem>
              </ToggleGroup>

              {people.length === 0 ? (
                <Text variant="muted" className="py-1 text-xs italic">
                  Nenhuma pessoa cadastrada. Cadastre amigos na aba Pessoas para rachar compras.
                </Text>
              ) : (
                people.map((p) => (
                  <View key={p.id} className="flex-row items-center justify-between gap-3">
                    <View className="flex-1 flex-row items-center gap-2">
                      <View
                        className="h-3.5 w-3.5 rounded-full"
                        style={{ backgroundColor: p.color }}
                      />
                      <Text className="font-sans-medium text-xs text-foreground">{p.name}</Text>
                    </View>
                    <View className="w-24">
                      <Input
                        className="h-10 text-sm"
                        placeholder={splitMode === "percentage" ? "%" : "R$"}
                        keyboardType="decimal-pad"
                        value={personSplits[p.id] || ""}
                        onChangeText={(val) => handlePersonSplitChange(p.id, val)}
                      />
                    </View>
                  </View>
                ))
              )}
            </View>
          ) : null}
        </View>

        {/* Zona de Exclusão */}
        {onDelete ? (
          <View className="pt-2">
            <Button
              variant="outline"
              onPress={() => setShowDeleteConfirm(true)}
              className="border-destructive/30 bg-destructive/10"
              accessibilityRole="button"
              accessibilityLabel="Excluir esta compra"
            >
              <Icon as={Trash} size={16} className="text-destructive" />
              <Text className="font-sans-semibold text-xs text-destructive">
                Excluir esta Compra
              </Text>
            </Button>
          </View>
        ) : null}
      </ModalSheet.Body>

      <ModalSheet.Footer>
        {onCancel ? (
          <Button
            variant="secondary"
            className="flex-1"
            onPress={onCancel}
            disabled={isSubmitting || isDeleting}
          >
            <Text>Cancelar</Text>
          </Button>
        ) : null}
        <Button
          className="flex-1 px-3"
          loading={isSubmitting}
          onPress={handleSubmit}
          disabled={isSubmitting || isDeleting}
        >
          <Text numberOfLines={1}>{isSubmitting ? "Salvando..." : "Salvar"}</Text>
        </Button>
      </ModalSheet.Footer>

      {onDelete ? (
        <DeleteConfirmationDialog
          isOpen={showDeleteConfirm}
          onClose={() => setShowDeleteConfirm(false)}
          onConfirm={handleDelete}
          isLoading={isDeleting}
          title="Excluir Compra"
          itemName={purchase.description}
          description="Esta ação excluirá permanentemente a compra e todas as suas parcelas geradas."
          confirmLabel="Excluir Definitivamente"
        />
      ) : null}
    </>
  );
}

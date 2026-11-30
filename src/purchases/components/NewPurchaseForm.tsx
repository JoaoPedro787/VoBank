import * as React from "react";
import { Pressable, ScrollView, View } from "react-native";
import {
  WarningCircle,
  Money,
  CalendarBlank,
  CreditCard as CardIcon,
  Minus,
  Plus,
  Users,
  Wallet,
} from "phosphor-react-native";
import { CreditCard } from "@/credit-cards/types/credit-cards.types";
import { Person } from "@/people/types/people.types";
import { DatePicker } from "@/shared/components/DatePicker";
import { FormField } from "@/shared/components/FormField";
import { ModalSheet } from "@/shared/components/ModalSheet";
import { Switch } from "@/shared/components/Switch";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { Icon } from "@/shared/components/ui/icon";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Separator } from "@/shared/components/ui/separator";
import { Text } from "@/shared/components/ui/text";
import { ToggleGroup, ToggleGroupIcon, ToggleGroupItem } from "@/shared/components/ui/toggle-group";
import { cn } from "@/shared/lib/utils";
import { formatBRL } from "@/shared/utils/currency";
import { calculateInstallmentDates } from "@/shared/utils/invoice-cycle";
import {
  calculatePurchaseSplitsAndInstallments,
  CalculatedInstallment,
} from "@/shared/utils/purchase-split";
import { CreatePurchaseData, CreateSplitData, PaymentMethod } from "../types/purchases.types";
import {
  formatDateBR,
  getTodayBR,
  getYesterdayBR,
  maskDateBR,
  parseDateBR,
} from "../utils/purchase-date";

export interface NewPurchaseFormProps {
  cards: CreditCard[];
  people: Person[];
  onSave: (data: CreatePurchaseData) => Promise<void>;
  onCancel?: () => void;
}

export function NewPurchaseForm({ cards, people, onSave, onCancel }: NewPurchaseFormProps) {
  const [description, setDescription] = React.useState("");
  const [amountStr, setAmountStr] = React.useState("");
  const [purchaseDateStr, setPurchaseDateStr] = React.useState("");
  const [isDatePickerOpen, setIsDatePickerOpen] = React.useState(false);
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>("credit");
  const [selectedCardId, setSelectedCardId] = React.useState<string | null>(() => {
    return cards.length > 0 ? cards[0].id : null;
  });
  const [installmentsCount, setInstallmentsCount] = React.useState(1);
  const [installmentsInput, setInstallmentsInput] = React.useState("1");

  // Rachar compras
  const [isSplitting, setIsSplitting] = React.useState(false);
  const [splitMode, setSplitMode] = React.useState<"percentage" | "amount">("percentage");
  const [personSplits, setPersonSplits] = React.useState<Record<string, string>>({});

  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (cards.length > 0 && !selectedCardId) {
      setSelectedCardId(cards[0].id);
    }
  }, [cards, selectedCardId]);

  const numericTotalAmount = React.useMemo(() => {
    if (!amountStr.trim()) return 0;
    const clean = amountStr.replace(",", ".");
    const parsed = parseFloat(clean);
    return isNaN(parsed) ? 0 : parsed;
  }, [amountStr]);

  const selectedCard = React.useMemo(() => {
    return cards.find((c) => c.id === selectedCardId) ?? null;
  }, [cards, selectedCardId]);

  const effectivePurchaseDate = React.useMemo(() => {
    if (!purchaseDateStr.trim()) return new Date();
    const parsed = parseDateBR(purchaseDateStr);
    return parsed ?? new Date();
  }, [purchaseDateStr]);

  // Cálculo ao vivo do preview de parcelas e divisão
  const previewInstallments = React.useMemo<CalculatedInstallment[]>(() => {
    if (numericTotalAmount <= 0) return [];

    try {
      const dates = calculateInstallmentDates({
        purchaseDate: effectivePurchaseDate,
        paymentMethod,
        totalInstallments: installmentsCount,
        card:
          paymentMethod === "credit" && selectedCard
            ? { closingDay: selectedCard.closingDay, dueDay: selectedCard.dueDay }
            : null,
      });

      let splitsInput: CreateSplitData[] | undefined;

      if (isSplitting) {
        splitsInput = [];
        for (const person of people) {
          const rawVal = personSplits[person.id];
          if (rawVal) {
            const parsed = parseFloat(rawVal.replace(",", "."));
            if (!isNaN(parsed) && parsed > 0) {
              if (splitMode === "percentage") {
                splitsInput.push({ personId: person.id, percentage: parsed });
              } else {
                splitsInput.push({ personId: person.id, amount: parsed });
              }
            }
          }
        }
      }

      return calculatePurchaseSplitsAndInstallments({
        totalAmount: numericTotalAmount,
        totalInstallments: installmentsCount,
        installmentDates: dates,
        splits: splitsInput,
      });
    } catch {
      return [];
    }
  }, [
    numericTotalAmount,
    effectivePurchaseDate,
    paymentMethod,
    installmentsCount,
    selectedCard,
    isSplitting,
    splitMode,
    people,
    personSplits,
  ]);

  const handlePersonSplitChange = (personId: string, val: string) => {
    setPersonSplits((prev) => ({
      ...prev,
      [personId]: val,
    }));
  };

  const handleIncrementInstallment = () => {
    if (installmentsCount < 36) {
      const next = installmentsCount + 1;
      setInstallmentsCount(next);
      setInstallmentsInput(String(next));
    }
  };

  const handleDecrementInstallment = () => {
    if (installmentsCount > 1) {
      const next = installmentsCount - 1;
      setInstallmentsCount(next);
      setInstallmentsInput(String(next));
    }
  };

  const handleInstallmentsChange = (value: string) => {
    const digitsOnly = value.replace(/\D/g, "");
    if (!digitsOnly) {
      setInstallmentsInput("");
      return;
    }

    const parsed = parseInt(digitsOnly, 10);
    if (isNaN(parsed)) return;

    const clamped = Math.min(36, Math.max(1, parsed));
    setInstallmentsCount(clamped);
    setInstallmentsInput(String(clamped));
  };

  const handleInstallmentsBlur = () => {
    if (!installmentsInput.trim()) {
      setInstallmentsInput(String(installmentsCount));
    }
  };

  const handleSubmit = async () => {
    if (!description.trim()) {
      setError("Informe a descrição da compra");
      return;
    }

    if (numericTotalAmount <= 0) {
      setError("Informe um valor válido maior que zero");
      return;
    }

    if (paymentMethod === "credit" && !selectedCardId) {
      setError("Selecione um cartão de crédito para a compra");
      return;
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
    }

    let finalPurchaseDate: Date | undefined;
    if (purchaseDateStr.trim()) {
      const parsed = parseDateBR(purchaseDateStr);
      if (!parsed) {
        setError("Data da compra inválida. Use o formato DD/MM/AAAA");
        return;
      }
      finalPurchaseDate = parsed;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onSave({
        description: description.trim(),
        totalAmount: numericTotalAmount,
        purchaseDate: finalPurchaseDate,
        paymentMethod,
        creditCardId: paymentMethod === "credit" ? selectedCardId : null,
        totalInstallments: paymentMethod === "credit" ? installmentsCount : 1,
        splits: finalSplits,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro ao registrar compra";
      setError(message);
    } finally {
      setIsSubmitting(false);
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

        {/* Valor em destaque no topo */}
        <View className="rounded-2xl border border-border bg-card px-4 py-3.5">
          <Label className="text-xs text-muted-foreground">Valor Total (R$)</Label>
          <View className="mt-1 flex-row items-center gap-2">
            <Text className="font-heading text-2xl text-muted-foreground">R$</Text>
            <Input
              placeholder="0,00"
              keyboardType="decimal-pad"
              value={amountStr}
              onChangeText={setAmountStr}
              accessibilityLabel="Valor Total (R$)"
              textAlignVertical="center"
              style={{ includeFontPadding: false }}
              className="h-14 flex-1 border-0 bg-transparent px-0 py-1 font-heading-extrabold text-3xl tracking-tight text-foreground tabular-nums"
            />
          </View>
        </View>

        {/* Descrição */}
        <FormField
          label="Descrição da Compra"
          placeholder="Ex: Supermercado, Cinema, Notebook..."
          value={description}
          onChangeText={setDescription}
        />

        {/* Data da Compra (Opcional) */}
        <View className="gap-1.5">
          <View className="flex-row items-center justify-between">
            <Pressable
              onPress={() => setIsDatePickerOpen(true)}
              className="flex-row items-center gap-1.5 active:opacity-70"
              accessibilityRole="button"
              accessibilityLabel="Selecionar data da compra no calendário"
            >
              <Icon as={CalendarBlank} size={14} className="text-primary" />
              <Text className="font-sans-medium text-sm text-foreground">
                Data da Compra{" "}
                <Text variant="muted" className="text-xs">
                  (Opcional)
                </Text>
              </Text>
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
            placeholder="DD/MM/AAAA (padrão: hoje)"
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
                testID="open-new-purchase-date-picker-button"
              >
                <Icon as={CalendarBlank} size={18} className="text-primary" />
              </Pressable>
            }
          />
        </View>

        <DatePicker
          visible={isDatePickerOpen}
          value={effectivePurchaseDate}
          onChange={(date) => {
            setPurchaseDateStr(formatDateBR(date));
          }}
          onClose={() => setIsDatePickerOpen(false)}
          title="Data da Compra"
          testID="new-purchase-date-picker"
        />

        {/* Método de Pagamento */}
        <View className="gap-2">
          <Label>Forma de Pagamento</Label>
          <ToggleGroup
            type="single"
            variant="outline"
            value={paymentMethod}
            onValueChange={(val) => {
              if (!val) return;
              const nextMethod = val as PaymentMethod;
              setPaymentMethod(nextMethod);
              if (nextMethod !== "credit") {
                setInstallmentsCount(1);
              }
            }}
            className="gap-2"
          >
            <ToggleGroupItem value="credit" className="flex-1">
              <ToggleGroupIcon as={CardIcon} size={15} />
              <Text>Crédito</Text>
            </ToggleGroupItem>
            <ToggleGroupItem value="debit" className="flex-1">
              <ToggleGroupIcon as={Wallet} size={15} />
              <Text>Débito</Text>
            </ToggleGroupItem>
            <ToggleGroupItem value="cash" className="flex-1">
              <ToggleGroupIcon as={Money} size={15} />
              <Text>À Vista</Text>
            </ToggleGroupItem>
          </ToggleGroup>
        </View>

        {/* Se for Crédito: Seletor de Cartão e Parcelas */}
        {paymentMethod === "credit" ? (
          <View className="gap-3 rounded-2xl border border-border bg-card/60 p-3.5">
            <Label>Cartão de Crédito</Label>
            {cards.length === 0 ? (
              <Text className="text-xs text-destructive">
                Nenhum cartão cadastrado. Cadastre um cartão na aba Cartões antes de registrar
                compras no crédito.
              </Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-2">
                  {cards.map((c) => {
                    const isSelected = c.id === selectedCardId;
                    return (
                      <Pressable
                        key={c.id}
                        onPress={() => setSelectedCardId(c.id)}
                        className={cn(
                          "flex-row items-center gap-2.5 rounded-xl border px-3 py-2",
                          isSelected ? "border-primary bg-background" : "border-border bg-card",
                        )}
                      >
                        <View
                          className="h-4 w-4 rounded-full"
                          style={{ backgroundColor: c.color }}
                        />
                        <View>
                          <Text
                            className={cn(
                              "font-sans-bold text-xs",
                              isSelected ? "text-foreground" : "text-muted-foreground",
                            )}
                          >
                            {c.name}
                          </Text>
                          <Text variant="muted" className="text-[10px]">
                            Fecha dia {c.closingDay} / Vence dia {c.dueDay}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </ScrollView>
            )}

            <Separator />

            {/* Quantidade de Parcelas */}
            <View className="flex-row items-center justify-between">
              <Label>Número de Parcelas</Label>
              <View className="flex-row items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onPress={handleDecrementInstallment}
                  className="h-10 w-10 rounded-lg"
                  accessibilityLabel="Diminuir parcelas"
                >
                  <Icon as={Minus} size={15} className="text-foreground" />
                </Button>
                <Input
                  value={installmentsInput}
                  onChangeText={handleInstallmentsChange}
                  onBlur={handleInstallmentsBlur}
                  keyboardType="number-pad"
                  maxLength={2}
                  selectTextOnFocus
                  textAlign="center"
                  style={{
                    paddingVertical: 0,
                    includeFontPadding: false,
                    textAlignVertical: "center",
                  }}
                  className="h-10 w-16 px-2 py-0 text-center font-heading text-base tabular-nums"
                  accessibilityLabel="Total de parcelas"
                  testID="installments-input"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onPress={handleIncrementInstallment}
                  className="h-10 w-10 rounded-lg"
                  accessibilityLabel="Aumentar parcelas"
                >
                  <Icon as={Plus} size={15} className="text-foreground" />
                </Button>
              </View>
            </View>
          </View>
        ) : null}

        {/* Rachar Compras */}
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
              testID="split-purchase-switch"
            />
          </View>

          {isSplitting ? (
            <View className="gap-3 pt-1">
              {/* Seletor de Modo: % ou R$ */}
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

              {/* Lista de Pessoas */}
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

        {/* Pré-visualização do Ciclo de Parcelas */}
        {previewInstallments.length > 0 ? (
          <Card className="gap-2.5 p-3.5">
            <View className="flex-row items-center justify-between">
              <Text className="font-sans-bold text-xs text-foreground">
                Resumo do Ciclo de Faturas ({previewInstallments.length}x)
              </Text>
              <Text className="font-heading text-xs text-primary tabular-nums">
                Total: R$ {numericTotalAmount.toFixed(2)}
              </Text>
            </View>

            <Separator />

            {previewInstallments.slice(0, 3).map((inst) => {
              const dateStr = inst.dueDate.toLocaleDateString("pt-BR", {
                timeZone: "UTC",
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              });

              return (
                <View
                  key={inst.installmentNumber}
                  className="flex-row items-center justify-between py-0.5"
                >
                  <View className="flex-row items-center gap-1.5">
                    <Badge variant="secondary">
                      <Text>
                        {inst.installmentNumber}/{previewInstallments.length}
                      </Text>
                    </Badge>
                    <Text variant="muted" className="text-xs">
                      Venc: {dateStr}
                    </Text>
                  </View>
                  <Text className="font-heading text-xs text-foreground tabular-nums">
                    {formatBRL(inst.amount)}
                  </Text>
                </View>
              );
            })}

            {previewInstallments.length > 3 ? (
              <Text variant="muted" className="text-center text-[11px] italic">
                + {previewInstallments.length - 3} parcelas subsequentes
              </Text>
            ) : null}
          </Card>
        ) : null}
      </ModalSheet.Body>

      <ModalSheet.Footer>
        {onCancel ? (
          <Button variant="secondary" className="flex-1" onPress={onCancel} disabled={isSubmitting}>
            <Text>Cancelar</Text>
          </Button>
        ) : null}
        <Button className="flex-1" loading={isSubmitting} onPress={handleSubmit}>
          <Text>{isSubmitting ? "Salvando..." : "Salvar"}</Text>
        </Button>
      </ModalSheet.Footer>
    </>
  );
}

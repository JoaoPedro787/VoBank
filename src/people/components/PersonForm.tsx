import * as React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { Check, User, WarningCircle } from "phosphor-react-native";
import { FormField } from "@/shared/components/FormField";
import { ModalSheet } from "@/shared/components/ModalSheet";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { Icon } from "@/shared/components/ui/icon";
import { Label } from "@/shared/components/ui/label";
import { Text } from "@/shared/components/ui/text";
import { PRESET_COLORS } from "@/shared/constants/colors";
import { cn } from "@/shared/lib/utils";
import { CreatePersonData, Person } from "../types/people.types";

export interface PersonFormProps {
  personToEdit?: Person | null;
  onSave: (data: CreatePersonData) => Promise<void>;
  onCancel?: () => void;
}

export function PersonForm({ personToEdit, onSave, onCancel }: PersonFormProps) {
  const [name, setName] = React.useState(personToEdit?.name || "");
  const [color, setColor] = React.useState(personToEdit?.color || PRESET_COLORS[0]);
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (personToEdit) {
      setName(personToEdit.name);
      setColor(personToEdit.color);
    } else {
      setName("");
      setColor(PRESET_COLORS[0]);
    }
    setError(null);
  }, [personToEdit]);

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("O nome da pessoa é obrigatório");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await onSave({
        name: name.trim(),
        color,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro ao salvar pessoa";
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

        <FormField
          label="Nome da Pessoa"
          placeholder="Ex: Lucas, Maria, João..."
          value={name}
          onChangeText={setName}
        />

        <View className="gap-2">
          <Label>Cor de Identificação</Label>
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
                      "h-10 w-10 items-center justify-center rounded-full border-2 active:scale-95",
                      isSelected ? "scale-110 border-primary" : "border-transparent",
                    )}
                    style={{ backgroundColor: preset }}
                  >
                    {isSelected ? <Icon as={Check} size={18} className="text-white" /> : null}
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </View>

        {/* Preview da Pessoa */}
        <Card className="flex-row items-center gap-3.5 p-4">
          <Avatar alt={name.trim() || "Preview"} className="h-12 w-12">
            <AvatarFallback style={{ backgroundColor: color }}>
              <Text className="font-heading text-lg text-white">
                {(name.trim()[0] || "P").toUpperCase()}
              </Text>
            </AvatarFallback>
          </Avatar>
          <View className="flex-1">
            <Text variant="muted" className="font-sans-medium text-xs">
              Pré-visualização
            </Text>
            <Text className="mt-0.5 font-sans-bold text-base text-foreground" numberOfLines={1}>
              {name.trim() || "Nome da pessoa"}
            </Text>
          </View>
          <View className="h-8 w-8 items-center justify-center rounded-full bg-primary/15">
            <Icon as={User} size={16} className="text-primary" />
          </View>
        </Card>
      </ModalSheet.Body>

      <ModalSheet.Footer>
        {onCancel ? (
          <Button variant="secondary" onPress={onCancel} disabled={isSubmitting}>
            <Text>Cancelar</Text>
          </Button>
        ) : null}
        <Button variant="default" loading={isSubmitting} onPress={handleSubmit}>
          <Text>{personToEdit ? "Salvar Alterações" : "Criar Pessoa"}</Text>
        </Button>
      </ModalSheet.Footer>
    </>
  );
}

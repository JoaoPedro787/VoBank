import * as React from "react";
import { Modal, View, Text, Pressable } from "react-native";
import { Host } from "@expo/ui";
import { Button } from "@/shared/components/Button";
import { hapticFeedback } from "@/shared/utils/haptics";

export type ConfirmationDialogVariant = "default" | "success" | "destructive";

export interface ConfirmationDialogProps {
  /** Indica se o diálogo está aberto */
  isOpen: boolean;
  /** Callback acionado ao solicitar fechar ou cancelar */
  onClose: () => void;
  /** Callback acionado ao confirmar a ação */
  onConfirm: () => void | Promise<void>;
  /** Título do diálogo */
  title: string;
  /** Descrição explicativa da ação */
  description?: string;
  /** Texto do botão de confirmação */
  confirmLabel?: string;
  /** Texto do botão de cancelamento */
  cancelLabel?: string;
  /** Estilo semântico do botão de confirmação */
  confirmVariant?: ConfirmationDialogVariant;
  /** Indica se a operação está em andamento */
  isLoading?: boolean;
  /** Identificador para testes */
  testID?: string;
}

export function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  confirmVariant = "default",
  isLoading = false,
  testID = "confirmation-dialog",
}: ConfirmationDialogProps) {
  if (!isOpen) return null;

  const handleConfirm = () => {
    if (confirmVariant === "destructive") {
      void hapticFeedback.notificationWarning();
    } else {
      void hapticFeedback.impactMedium();
    }
    onConfirm();
  };

  const handleClose = () => {
    void hapticFeedback.selection();
    onClose();
  };

  return (
    <Host matchContents testID={testID}>
      <Modal
        visible={isOpen}
        transparent
        statusBarTranslucent
        animationType="fade"
        onRequestClose={handleClose}
        testID={`${testID}-modal`}
      >
        <View className="flex-1 items-center justify-center bg-black/60 px-6">
          <Pressable
            className="absolute inset-0"
            onPress={isLoading ? undefined : handleClose}
            accessibilityLabel="Fechar diálogo"
          />
          <View className="w-full max-w-md rounded-[24px] border border-border bg-card p-5 shadow-2xl">
            <Text className="text-lg font-bold text-foreground">{title}</Text>
            {description ? (
              <Text className="mt-2 text-sm text-muted-foreground leading-relaxed">
                {description}
              </Text>
            ) : null}
            <View className="mt-6 flex-row items-center gap-3">
              <Button
                variant="secondary"
                label={cancelLabel}
                onPress={handleClose}
                disabled={isLoading}
                className="flex-1 px-3"
                testID={`${testID}-cancel`}
              />
              <Button
                variant={confirmVariant}
                label={confirmLabel}
                loading={isLoading}
                onPress={handleConfirm}
                disabled={isLoading}
                className="flex-1 px-3"
                testID={`${testID}-confirm`}
              />
            </View>
          </View>
        </View>
      </Modal>
    </Host>
  );
}

export default ConfirmationDialog;

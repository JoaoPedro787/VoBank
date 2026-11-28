import * as React from "react";
import { View, Text } from "react-native";
import { Host } from "@expo/ui";
import { Alert, Button } from "@expo/ui/swift-ui";
import { hapticFeedback } from "@/shared/utils/haptics";
import type { ConfirmationDialogProps } from "./ConfirmationDialog";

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
      <Alert
        title={title}
        isPresented={isOpen}
        onIsPresentedChange={(isPresented) => {
          if (!isPresented && isOpen && !isLoading) {
            handleClose();
          }
        }}
      >
        <Alert.Trigger>
          <View />
        </Alert.Trigger>
        <Alert.Actions>
          <Button
            label={cancelLabel}
            role="cancel"
            onPress={() => {
              if (!isLoading) handleClose();
            }}
          />
          <Button
            label={isLoading ? "Aguarde..." : confirmLabel}
            role={confirmVariant === "destructive" ? "destructive" : "default"}
            onPress={() => {
              if (!isLoading) handleConfirm();
            }}
          />
        </Alert.Actions>
        {description ? (
          <Alert.Message>
            <Text>{description}</Text>
          </Alert.Message>
        ) : null}
      </Alert>
    </Host>
  );
}

export default ConfirmationDialog;

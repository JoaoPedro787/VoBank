import * as React from "react";
import { ActivityIndicator, useColorScheme } from "react-native";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog";
import { buttonVariants } from "@/shared/components/ui/button";
import { Text } from "@/shared/components/ui/text";
import { THEME } from "@/shared/constants/colors";
import { cn } from "@/shared/lib/utils";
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
  const colorScheme = useColorScheme() === "dark" ? "dark" : "light";
  const theme = THEME[colorScheme];

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (isLoading) return;
    if (confirmVariant === "destructive") {
      void hapticFeedback.notificationWarning();
    } else {
      void hapticFeedback.impactMedium();
    }
    void onConfirm();
  };

  const handleClose = () => {
    if (isLoading) return;
    void hapticFeedback.selection();
    onClose();
  };

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          handleClose();
        }
      }}
    >
      <AlertDialogContent testID={testID}>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description ? <AlertDialogDescription>{description}</AlertDialogDescription> : null}
        </AlertDialogHeader>
        <AlertDialogFooter className="mt-2">
          <AlertDialogCancel
            disabled={isLoading}
            onPress={handleClose}
            className={cn(buttonVariants({ variant: "secondary" }), "flex-1 px-3")}
            testID={`${testID}-cancel`}
          >
            <Text className="font-sans-semibold text-sm text-secondary-foreground">
              {cancelLabel}
            </Text>
          </AlertDialogCancel>
          <AlertDialogAction
            closeOnPress={false}
            disabled={isLoading}
            onPress={handleConfirm}
            className={cn(buttonVariants({ variant: confirmVariant }), "flex-1 px-3")}
            testID={`${testID}-confirm`}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={theme.primaryForeground} />
            ) : (
              <Text
                className={cn(
                  "font-sans-semibold text-sm",
                  confirmVariant === "destructive"
                    ? "text-destructive-foreground"
                    : confirmVariant === "success"
                      ? "text-success-foreground"
                      : "text-primary-foreground",
                )}
              >
                {confirmLabel}
              </Text>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default ConfirmationDialog;

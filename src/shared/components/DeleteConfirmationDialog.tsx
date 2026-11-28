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

export interface DeleteConfirmationDialogProps {
  /** Indica se o diálogo está aberto */
  isOpen: boolean;
  /** Callback acionado ao solicitar fechar ou cancelar */
  onClose: () => void;
  /** Callback acionado ao confirmar a exclusão */
  onConfirm: () => void | Promise<void>;
  /** Título do diálogo */
  title: string;
  /** Descrição explicativa do impacto da exclusão */
  description?: string;
  /** Nome do item a ser excluído (utilizado como fallback na mensagem) */
  itemName?: string;
  /** Texto do botão de confirmação */
  confirmText?: string;
  /** Rótulo alternativo do botão de confirmação */
  confirmLabel?: string;
  /** Texto do botão de cancelamento */
  cancelText?: string;
  /** Rótulo alternativo do botão de cancelamento */
  cancelLabel?: string;
  /** Indica se a operação de exclusão está em andamento */
  isLoading?: boolean;
  /** Se o botão de ação possui estilo destrutivo */
  destructive?: boolean;
  /** Identificador para testes */
  testID?: string;
}

export function DeleteConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  itemName,
  confirmText,
  confirmLabel,
  cancelText = "Cancelar",
  cancelLabel,
  isLoading = false,
  destructive = true,
  testID = "delete-confirmation-dialog",
}: DeleteConfirmationDialogProps) {
  const colorScheme = useColorScheme() === "dark" ? "dark" : "light";
  const theme = THEME[colorScheme];

  const resolvedConfirmText = confirmText ?? confirmLabel ?? "Excluir";
  const resolvedCancelText = cancelLabel ?? cancelText ?? "Cancelar";
  const resolvedDescription =
    description ?? (itemName ? `Tem certeza que deseja remover ${itemName}?` : undefined);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (isLoading) return;
    void hapticFeedback.notificationWarning();
    void onConfirm();
  };

  const handleClose = () => {
    if (isLoading) return;
    void hapticFeedback.selection();
    onClose();
  };

  const actionVariant = destructive ? "destructive" : "default";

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
          {resolvedDescription ? (
            <AlertDialogDescription>{resolvedDescription}</AlertDialogDescription>
          ) : null}
        </AlertDialogHeader>
        <AlertDialogFooter className="mt-2">
          <AlertDialogCancel
            disabled={isLoading}
            onPress={handleClose}
            className={cn(buttonVariants({ variant: "secondary" }), "flex-1 px-3")}
            testID={`${testID}-cancel`}
          >
            <Text className="font-sans-semibold text-sm text-secondary-foreground">
              {resolvedCancelText}
            </Text>
          </AlertDialogCancel>
          <AlertDialogAction
            closeOnPress={false}
            disabled={isLoading}
            onPress={handleConfirm}
            className={cn(buttonVariants({ variant: actionVariant }), "flex-1 px-3")}
            testID={`${testID}-confirm`}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={theme.destructiveForeground} />
            ) : (
              <Text
                className={cn(
                  "font-sans-semibold text-sm",
                  destructive ? "text-destructive-foreground" : "text-primary-foreground",
                )}
              >
                {resolvedConfirmText}
              </Text>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default DeleteConfirmationDialog;

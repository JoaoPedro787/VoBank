import * as DialogPrimitive from "@rn-primitives/dialog";
import { X } from "phosphor-react-native";
import * as React from "react";
import { Platform, View, type ViewProps } from "react-native";
import { Icon } from "@/shared/components/ui/icon";
import { cn } from "@/shared/lib/utils";

const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogPortal = DialogPrimitive.Portal;
const DialogClose = DialogPrimitive.Close;

function DialogOverlay({
  className,
  ...props
}: DialogPrimitive.OverlayProps & React.RefAttributes<DialogPrimitive.OverlayRef>) {
  return (
    <DialogPrimitive.Overlay
      className={cn(
        "absolute inset-0 z-50 flex items-center justify-center bg-[#022C22]/60 p-4",
        Platform.select({
          web: "fixed inset-0 animate-in fade-in-0",
        }),
        className,
      )}
      {...props}
    />
  );
}

function DialogContent({
  className,
  portalHost,
  children,
  showCloseButton = false,
  ...props
}: DialogPrimitive.ContentProps &
  React.RefAttributes<DialogPrimitive.ContentRef> & {
    portalHost?: string;
    showCloseButton?: boolean;
  }) {
  return (
    <DialogPortal hostName={portalHost}>
      <DialogOverlay>
        <DialogPrimitive.Content
          className={cn(
            "relative z-50 w-full max-w-md gap-4 rounded-2xl border border-border bg-card p-5",
            Platform.select({
              web: "animate-in fade-in-0 zoom-in-95 duration-200",
            }),
            className,
          )}
          {...props}
        >
          {children}
          {showCloseButton ? (
            <DialogPrimitive.Close
              className="absolute right-4 top-4 rounded-lg p-1 opacity-70 active:opacity-100"
              hitSlop={8}
            >
              <Icon as={X} size={18} className="text-muted-foreground" />
            </DialogPrimitive.Close>
          ) : null}
        </DialogPrimitive.Content>
      </DialogOverlay>
    </DialogPortal>
  );
}

function DialogHeader({ className, ...props }: ViewProps) {
  return <View className={cn("flex flex-col gap-1.5", className)} {...props} />;
}

function DialogFooter({ className, ...props }: ViewProps) {
  return <View className={cn("flex-row items-center justify-end gap-2", className)} {...props} />;
}

function DialogTitle({
  className,
  ...props
}: DialogPrimitive.TitleProps & React.RefAttributes<DialogPrimitive.TitleRef>) {
  return (
    <DialogPrimitive.Title
      className={cn("font-heading text-lg leading-none text-foreground", className)}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.DescriptionProps & React.RefAttributes<DialogPrimitive.DescriptionRef>) {
  return (
    <DialogPrimitive.Description
      className={cn("font-sans text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};

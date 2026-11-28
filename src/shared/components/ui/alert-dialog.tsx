import * as AlertDialogPrimitive from "@rn-primitives/alert-dialog";
import * as React from "react";
import { Platform, Pressable, View, type ViewProps } from "react-native";
import { buttonTextVariants, buttonVariants } from "@/shared/components/ui/button";
import { TextClassContext } from "@/shared/components/ui/text";
import { cn } from "@/shared/lib/utils";

const AlertDialog = AlertDialogPrimitive.Root;
const AlertDialogTrigger = AlertDialogPrimitive.Trigger;
const AlertDialogPortal = AlertDialogPrimitive.Portal;

function AlertDialogOverlay({
  className,
  ...props
}: AlertDialogPrimitive.OverlayProps & React.RefAttributes<AlertDialogPrimitive.OverlayRef>) {
  return (
    <AlertDialogPrimitive.Overlay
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

function AlertDialogContent({
  className,
  portalHost,
  ...props
}: AlertDialogPrimitive.ContentProps &
  React.RefAttributes<AlertDialogPrimitive.ContentRef> & {
    portalHost?: string;
  }) {
  return (
    <AlertDialogPortal hostName={portalHost}>
      <AlertDialogOverlay>
        <AlertDialogPrimitive.Content
          className={cn(
            "z-50 w-full max-w-md gap-4 rounded-2xl border border-border bg-card p-6",
            Platform.select({
              web: "animate-in fade-in-0 zoom-in-95 duration-200",
            }),
            className,
          )}
          {...props}
        />
      </AlertDialogOverlay>
    </AlertDialogPortal>
  );
}

function AlertDialogHeader({ className, ...props }: ViewProps) {
  return (
    <TextClassContext.Provider value="text-center sm:text-left">
      <View className={cn("flex flex-col gap-2", className)} {...props} />
    </TextClassContext.Provider>
  );
}

function AlertDialogFooter({ className, ...props }: ViewProps) {
  return <View className={cn("flex-row items-center justify-end gap-3", className)} {...props} />;
}

function AlertDialogTitle({
  className,
  ...props
}: AlertDialogPrimitive.TitleProps & React.RefAttributes<AlertDialogPrimitive.TitleRef>) {
  return (
    <AlertDialogPrimitive.Title
      className={cn("font-heading text-lg text-foreground", className)}
      {...props}
    />
  );
}

function AlertDialogDescription({
  className,
  ...props
}: AlertDialogPrimitive.DescriptionProps &
  React.RefAttributes<AlertDialogPrimitive.DescriptionRef>) {
  return (
    <AlertDialogPrimitive.Description
      className={cn("font-sans text-sm leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  );
}

function AlertDialogAction({
  className,
  closeOnPress = true,
  ...props
}: AlertDialogPrimitive.ActionProps &
  React.RefAttributes<AlertDialogPrimitive.ActionRef> & {
    closeOnPress?: boolean;
  }) {
  return (
    <TextClassContext.Provider value={buttonTextVariants({ variant: "default" })}>
      {closeOnPress ? (
        <AlertDialogPrimitive.Action className={cn(buttonVariants(), className)} {...props} />
      ) : (
        <Pressable
          accessibilityRole="button"
          className={cn(buttonVariants(), className)}
          {...props}
        />
      )}
    </TextClassContext.Provider>
  );
}

function AlertDialogCancel({
  className,
  ...props
}: AlertDialogPrimitive.CancelProps & React.RefAttributes<AlertDialogPrimitive.CancelRef>) {
  return (
    <TextClassContext.Provider value={buttonTextVariants({ variant: "secondary" })}>
      <AlertDialogPrimitive.Cancel
        className={cn(buttonVariants({ variant: "secondary" }), className)}
        {...props}
      />
    </TextClassContext.Provider>
  );
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
};

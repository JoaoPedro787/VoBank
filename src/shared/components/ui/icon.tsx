import * as React from "react";
import type { Icon as PhosphorIcon, IconProps as PhosphorIconProps } from "phosphor-react-native";
import { cssInterop } from "nativewind";
import { cn } from "@/shared/lib/utils";
import { TextClassContext } from "./text";

type IconProps = PhosphorIconProps & {
  as: PhosphorIcon;
  className?: string;
};

function IconImpl({ as: IconComponent, ...props }: IconProps) {
  return <IconComponent {...props} />;
}

if (typeof cssInterop === "function") {
  cssInterop(IconImpl, {
    className: {
      target: "style",
      nativeStyleToProp: {
        color: true,
        height: "size",
        width: "size",
      },
    },
  });
}

function Icon({
  as: IconComponent,
  className,
  size = 16,
  weight = "regular",
  ...props
}: IconProps) {
  const textClass = React.useContext(TextClassContext);
  return (
    <IconImpl
      as={IconComponent}
      className={cn("text-foreground", textClass, className)}
      size={size}
      weight={weight}
      {...props}
    />
  );
}

export { Icon };
export type { IconProps };

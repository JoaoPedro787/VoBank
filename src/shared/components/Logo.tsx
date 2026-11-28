import * as React from "react";
import { Image, View, type ImageProps, type ViewProps } from "react-native";
import { cn } from "@/shared/lib/utils";
import appIcon from "../../../assets/images/icon.png";

export interface LogoProps extends ViewProps {
  size?: number;
  className?: string;
  imageProps?: Partial<ImageProps>;
}

export function Logo({ size = 64, className, style, imageProps, ...rest }: LogoProps) {
  return (
    <View
      style={[{ width: size, height: size }, style]}
      className={cn("overflow-hidden rounded-2xl border border-border", className)}
      {...rest}
    >
      <Image
        source={appIcon}
        style={{ width: "100%", height: "100%" }}
        resizeMode="cover"
        {...imageProps}
      />
    </View>
  );
}

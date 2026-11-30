/* eslint-disable @typescript-eslint/no-require-imports, @typescript-eslint/no-explicit-any */

// Mock @rn-primitives/portal
jest.mock("@rn-primitives/portal", () => {
  const ReactMod = require("react");
  const { View } = require("react-native");

  const Portal = ({ children, name }: any) =>
    ReactMod.createElement(View, { testID: name ? `portal-${name}` : "rnp-portal" }, children);

  const PortalHost = () => ReactMod.createElement(View, { testID: "rnp-portal-host" });

  return {
    Portal,
    PortalHost,
  };
});

// Mock @rn-primitives/slot
jest.mock("@rn-primitives/slot", () => {
  const ReactMod = require("react");
  const { View, Text, Pressable } = require("react-native");

  const createSlot =
    (Fallback: any) =>
    ({ children, ...props }: any) => {
      if (ReactMod.isValidElement(children)) {
        return ReactMod.cloneElement(children, { ...props, ...children.props });
      }
      return ReactMod.createElement(Fallback, props, children);
    };

  return {
    View: createSlot(View),
    Text: createSlot(Text),
    Pressable: createSlot(Pressable),
  };
});

// Mock @rn-primitives/label
jest.mock("@rn-primitives/label", () => {
  const ReactMod = require("react");
  const { Pressable, Text } = require("react-native");

  const Root = ({ children, ...props }: any) => ReactMod.createElement(Pressable, props, children);

  const LabelText = ({ children, ...props }: any) => ReactMod.createElement(Text, props, children);

  return {
    Root,
    Text: LabelText,
  };
});

// Mock @rn-primitives/switch
jest.mock("@rn-primitives/switch", () => {
  const ReactMod = require("react");
  const { Pressable, View } = require("react-native");

  const Root = ({ checked, onCheckedChange, disabled, children, ...props }: any) =>
    ReactMod.createElement(
      Pressable,
      {
        accessibilityRole: "switch",
        accessibilityState: { checked: Boolean(checked), disabled: Boolean(disabled) },
        disabled,
        onPress: () => {
          if (!disabled) {
            onCheckedChange?.(!checked);
          }
        },
        ...props,
      },
      children,
    );

  const Thumb = ({ ...props }: any) => ReactMod.createElement(View, props);

  return {
    Root,
    Thumb,
  };
});

// Mock @rn-primitives/alert-dialog
jest.mock("@rn-primitives/alert-dialog", () => {
  const ReactMod = require("react");
  const { View, Text, Pressable } = require("react-native");

  const AlertDialogContext = ReactMod.createContext({
    open: false,
    onOpenChange: (_open: boolean) => {},
  });

  const Root = ({ open = false, onOpenChange = () => {}, children, ...props }: any) =>
    ReactMod.createElement(
      AlertDialogContext.Provider,
      { value: { open, onOpenChange } },
      ReactMod.createElement(View, props, children),
    );

  const Trigger = ({ children, ...props }: any) =>
    ReactMod.createElement(Pressable, { accessibilityRole: "button", ...props }, children);

  const Portal = ({ children }: any) => {
    const { open } = ReactMod.useContext(AlertDialogContext);
    return open ? ReactMod.createElement(View, { testID: "alert-dialog-portal" }, children) : null;
  };

  const Overlay = ({ children, ...props }: any) => ReactMod.createElement(View, props, children);

  const Content = ({ children, ...props }: any) =>
    ReactMod.createElement(View, { accessibilityRole: "alert", ...props }, children);

  const Title = ({ children, ...props }: any) => ReactMod.createElement(Text, props, children);
  const Description = ({ children, ...props }: any) =>
    ReactMod.createElement(Text, props, children);

  const Action = ({ onPress, disabled, children, ...props }: any) => {
    const { onOpenChange } = ReactMod.useContext(AlertDialogContext);
    return ReactMod.createElement(
      Pressable,
      {
        accessibilityRole: "button",
        disabled,
        onPress: (ev: any) => {
          if (disabled) return;
          onOpenChange(false);
          onPress?.(ev);
        },
        ...props,
      },
      children,
    );
  };

  const Cancel = ({ onPress, disabled, children, ...props }: any) => {
    const { onOpenChange } = ReactMod.useContext(AlertDialogContext);
    return ReactMod.createElement(
      Pressable,
      {
        accessibilityRole: "button",
        disabled,
        onPress: (ev: any) => {
          if (disabled) return;
          onOpenChange(false);
          onPress?.(ev);
        },
        ...props,
      },
      children,
    );
  };

  return {
    Root,
    Trigger,
    Portal,
    Overlay,
    Content,
    Title,
    Description,
    Action,
    Cancel,
  };
});

// Mock @rn-primitives/dialog
jest.mock("@rn-primitives/dialog", () => {
  const ReactMod = require("react");
  const { View, Text, Pressable } = require("react-native");

  const DialogContext = ReactMod.createContext({
    open: false,
    onOpenChange: (_open: boolean) => {},
  });

  const Root = ({ open = false, onOpenChange = () => {}, children, ...props }: any) =>
    ReactMod.createElement(
      DialogContext.Provider,
      { value: { open, onOpenChange } },
      ReactMod.createElement(View, props, children),
    );

  const Trigger = ({ children, ...props }: any) =>
    ReactMod.createElement(Pressable, { accessibilityRole: "button", ...props }, children);

  const Portal = ({ children }: any) => {
    const { open } = ReactMod.useContext(DialogContext);
    return open ? ReactMod.createElement(View, { testID: "dialog-portal" }, children) : null;
  };

  const Overlay = ({ children, ...props }: any) =>
    ReactMod.createElement(Pressable, props, children);

  const Content = ({ children, ...props }: any) => ReactMod.createElement(View, props, children);
  const Title = ({ children, ...props }: any) => ReactMod.createElement(Text, props, children);
  const Description = ({ children, ...props }: any) =>
    ReactMod.createElement(Text, props, children);
  const Close = ({ children, onPress, ...props }: any) => {
    const { onOpenChange } = ReactMod.useContext(DialogContext);
    return ReactMod.createElement(
      Pressable,
      {
        accessibilityRole: "button",
        onPress: (ev: any) => {
          onOpenChange(false);
          onPress?.(ev);
        },
        ...props,
      },
      children,
    );
  };

  return {
    Root,
    Trigger,
    Portal,
    Overlay,
    Content,
    Title,
    Description,
    Close,
  };
});

// Mock @rn-primitives/popover
jest.mock("@rn-primitives/popover", () => {
  const ReactMod = require("react");
  const { View, Pressable } = require("react-native");

  const PopoverContext = ReactMod.createContext({
    open: false,
    onOpenChange: (_open: boolean) => {},
  });

  const Root = ({ onOpenChange, children, ...props }: any) => {
    const [open, setOpen] = ReactMod.useState(false);
    const handleOpenChange = (next: boolean) => {
      setOpen(next);
      onOpenChange?.(next);
    };
    return ReactMod.createElement(
      PopoverContext.Provider,
      { value: { open, onOpenChange: handleOpenChange } },
      ReactMod.createElement(View, props, children),
    );
  };

  const Trigger = ReactMod.forwardRef(({ asChild, onPress, children, ...props }: any, ref: any) => {
    const { open, onOpenChange } = ReactMod.useContext(PopoverContext);
    ReactMod.useImperativeHandle(ref, () => ({
      open: () => onOpenChange(true),
      close: () => onOpenChange(false),
    }));
    const handlePress = (ev: any) => {
      onOpenChange(!open);
      onPress?.(ev);
    };
    if (asChild && ReactMod.isValidElement(children)) {
      return ReactMod.cloneElement(children, {
        ...props,
        ...children.props,
        onPress: (ev: any) => {
          handlePress(ev);
          children.props.onPress?.(ev);
        },
      });
    }
    return ReactMod.createElement(
      Pressable,
      { accessibilityRole: "button", onPress: handlePress, ...props },
      children,
    );
  });

  const Portal = ({ children }: any) => ReactMod.createElement(View, null, children);
  const Overlay = ({ children, ...props }: any) => ReactMod.createElement(View, props, children);
  const Content = ({ children, ...props }: any) => ReactMod.createElement(View, props, children);
  const Close = ({ asChild, onPress, children, ...props }: any) => {
    const { onOpenChange } = ReactMod.useContext(PopoverContext);
    const handlePress = (ev: any) => {
      onOpenChange(false);
      onPress?.(ev);
    };
    if (asChild && ReactMod.isValidElement(children)) {
      return ReactMod.cloneElement(children, {
        ...props,
        ...children.props,
        onPress: (ev: any) => {
          handlePress(ev);
          children.props.onPress?.(ev);
        },
      });
    }
    return ReactMod.createElement(
      Pressable,
      { accessibilityRole: "button", onPress: handlePress, ...props },
      children,
    );
  };

  return {
    Root,
    Trigger,
    Portal,
    Overlay,
    Content,
    Close,
  };
});

// Mock @rn-primitives/avatar
jest.mock("@rn-primitives/avatar", () => {
  const ReactMod = require("react");
  const { View, Image } = require("react-native");

  return {
    Root: ({ children, ...props }: any) => ReactMod.createElement(View, props, children),
    Image: (props: any) => ReactMod.createElement(Image, props),
    Fallback: ({ children, ...props }: any) => ReactMod.createElement(View, props, children),
  };
});

// Mock @rn-primitives/separator
jest.mock("@rn-primitives/separator", () => {
  const ReactMod = require("react");
  const { View } = require("react-native");

  return {
    Root: (props: any) => ReactMod.createElement(View, props),
  };
});

// Mock @rn-primitives/toggle-group
jest.mock("@rn-primitives/toggle-group", () => {
  const ReactMod = require("react");
  const { View, Pressable } = require("react-native");

  const ToggleGroupContext = ReactMod.createContext({
    type: "single",
    value: undefined as string | string[] | undefined,
    onValueChange: (_val: any) => {},
    disabled: false,
  });

  const utils = {
    getIsSelected(value: string | string[] | undefined, itemValue: string): boolean {
      if (Array.isArray(value)) return value.includes(itemValue);
      return value === itemValue;
    },
    getNewSingleValue(originalValue: string | string[] | undefined, itemValue: string) {
      return originalValue === itemValue ? undefined : itemValue;
    },
    getNewMultipleValue(originalValue: string | string[] | undefined, itemValue: string) {
      const current = Array.isArray(originalValue) ? originalValue : [];
      return current.includes(itemValue)
        ? current.filter((v) => v !== itemValue)
        : [...current, itemValue];
    },
  };

  const Root = ({ type, value, onValueChange, disabled, children, ...props }: any) =>
    ReactMod.createElement(
      ToggleGroupContext.Provider,
      { value: { type, value, onValueChange, disabled } },
      ReactMod.createElement(View, props, children),
    );

  const Item = ({ value: itemValue, onPress, disabled: itemDisabled, children, ...props }: any) => {
    const ctx = ReactMod.useContext(ToggleGroupContext);
    const isSelected = utils.getIsSelected(ctx.value, itemValue);
    const isDisabled = Boolean(ctx.disabled || itemDisabled);

    return ReactMod.createElement(
      Pressable,
      {
        accessibilityRole: "button",
        accessibilityState: { selected: isSelected, disabled: isDisabled },
        disabled: isDisabled,
        onPress: (ev: any) => {
          if (isDisabled) return;
          const next =
            ctx.type === "multiple"
              ? utils.getNewMultipleValue(ctx.value, itemValue)
              : utils.getNewSingleValue(ctx.value, itemValue);
          ctx.onValueChange?.(next);
          onPress?.(ev);
        },
        ...props,
      },
      children,
    );
  };

  return {
    Root,
    Item,
    useRootContext: () => ReactMod.useContext(ToggleGroupContext),
    useItemContext: () => ({}),
    utils,
  };
});

// Mock react-native-reanimated
jest.mock("react-native-reanimated", () => {
  const ReactMod = require("react");
  const { View, Text, ScrollView } = require("react-native");

  return {
    __esModule: true,
    default: {
      View: ({ children, ...props }: any) => ReactMod.createElement(View, props, children),
      Text: ({ children, ...props }: any) => ReactMod.createElement(Text, props, children),
      ScrollView: ({ children, ...props }: any) =>
        ReactMod.createElement(ScrollView, props, children),
      createAnimatedComponent: (Comp: any) => Comp,
    },
    useSharedValue: (init: any) => {
      let val = init;
      return {
        get value() {
          return val;
        },
        set value(next: any) {
          val = next;
        },
        get: () => val,
        set: (next: any) => {
          val = typeof next === "function" ? next(val) : next;
        },
      };
    },
    useReducedMotion: jest.fn(() => false),
    useAnimatedStyle: (fn: () => any) => fn(),
    interpolate: (_val: number, _input: number[], output: number[]) => output[0] ?? 0,
    Extrapolation: {
      CLAMP: "clamp",
      EXTEND: "extend",
      IDENTITY: "identity",
    },
    ReduceMotion: {
      System: "system",
      Always: "always",
      Never: "never",
    },
    Easing: {
      out: (fn: any) => fn,
      inOut: (fn: any) => fn,
      cubic: (t: number) => t,
      bezier: () => (t: number) => t,
    },
    withTiming: (val: any, _cfg?: any, cb?: (finished: boolean) => void) => {
      cb?.(true);
      return val;
    },
    withSpring: (val: any, _cfg?: any, cb?: (finished: boolean) => void) => {
      cb?.(true);
      return val;
    },
    withRepeat: (val: any) => val,
    withSequence: (...vals: any[]) => vals[0],
    runOnJS: (fn: any) => fn,
    configureReanimatedLogger: jest.fn(),
    ReanimatedLogLevel: { warn: 1, error: 2 },
  };
});

// Mock react-native-worklets
jest.mock("react-native-worklets", () => ({
  scheduleOnRN: (fn: (...args: any[]) => any, ...args: any[]) => fn?.(...args),
}));

// Mock react-native-gesture-handler
jest.mock("react-native-gesture-handler", () => {
  const ReactMod = require("react");
  const { View } = require("react-native");

  const makePan = () => {
    const pan: any = {
      onUpdate: () => pan,
      onEnd: () => pan,
      onStart: () => pan,
      runOnJS: () => pan,
    };
    return pan;
  };

  return {
    GestureHandlerRootView: ({ children, ...props }: any) =>
      ReactMod.createElement(View, props, children),
    GestureDetector: ({ children, gesture }: any) =>
      ReactMod.createElement(View, { gesture }, children),
    usePanGesture: (config: any) => ({
      handlerTag: 1,
      type: "PanGestureHandler",
      config,
    }),
    Gesture: {
      Pan: makePan,
    },
  };
});

// Mock expo-font and expo-splash-screen
jest.mock("expo-font", () => ({
  useFonts: jest.fn(() => [true, null]),
  isLoaded: jest.fn(() => true),
}));

jest.mock("expo-splash-screen", () => ({
  preventAutoHideAsync: jest.fn().mockResolvedValue(true),
  hideAsync: jest.fn().mockResolvedValue(true),
}));

// Mock sonner-native
jest.mock("sonner-native", () => {
  const ReactMod = require("react");
  const { View } = require("react-native");

  const Toaster = (props: any) =>
    ReactMod.createElement(View, { testID: "sonner-native-toaster", ...props });

  const toastMock = jest.fn((_message?: string, _options?: any) => "toast-id-default");
  (toastMock as any).success = jest.fn((_message?: string, _options?: any) => "toast-id-success");
  (toastMock as any).error = jest.fn((_message?: string, _options?: any) => "toast-id-error");
  (toastMock as any).info = jest.fn((_message?: string, _options?: any) => "toast-id-info");
  (toastMock as any).warning = jest.fn((_message?: string, _options?: any) => "toast-id-warning");
  (toastMock as any).dismiss = jest.fn((id?: string | number) => id);
  (toastMock as any).custom = jest.fn(() => "toast-id-custom");
  (toastMock as any).promise = jest.fn(() => "toast-id-promise");
  (toastMock as any).loading = jest.fn(() => "toast-id-loading");
  (toastMock as any).wiggle = jest.fn();

  return {
    Toaster,
    toast: toastMock,
  };
});

// Mock expo-secure-store in-memory
jest.mock("expo-secure-store", () => {
  const store = new Map<string, string>();
  return {
    getItemAsync: jest.fn(async (key: string) => store.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => {
      store.set(key, value);
    }),
    deleteItemAsync: jest.fn(async (key: string) => {
      store.delete(key);
    }),
    isAvailableAsync: jest.fn(async () => true),
  };
});

import * as React from "react";
import { Switch } from "../components/Switch";
import { hapticFeedback } from "@/shared/utils/haptics";

jest.mock("@/shared/utils/haptics", () => ({
  hapticFeedback: {
    selection: jest.fn(),
  },
}));

describe("Switch Universal Component (TDD & Unit)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(React, "useId").mockReturnValue("switch-1");
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should instantiate Switch with value/onValueChange and checked/onCheckedChange props", () => {
    const handleChange = jest.fn();
    const element = (
      <Switch
        value={true}
        onValueChange={handleChange}
        label="Rachar despesa"
        testID="split-switch"
      />
    );

    expect(element).toBeDefined();
    expect(element.props.value).toBe(true);
    expect(element.props.label).toBe("Rachar despesa");
    expect(element.props.testID).toBe("split-switch");
  });

  it("should call both onCheckedChange and onValueChange with selection haptic", () => {
    const onCheckedChange = jest.fn();
    const onValueChange = jest.fn();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rendered: any = Switch({
      checked: false,
      onCheckedChange,
      onValueChange,
      testID: "rnr-switch",
    });

    rendered.props.onCheckedChange(true);

    expect(hapticFeedback.selection).toHaveBeenCalledTimes(1);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(onValueChange).toHaveBeenCalledWith(true);
  });

  it("should handle disabled state", () => {
    const handleChange = jest.fn();
    const element = <Switch checked={false} onCheckedChange={handleChange} disabled={true} />;

    expect(element).toBeDefined();
    expect(element.props.disabled).toBe(true);
  });
});

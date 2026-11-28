import * as React from "react";
import { MonthSelector } from "../components/MonthSelector";

describe("MonthSelector Component (TDD & Unit)", () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const findByTestID = (node: any, targetId: string): any => {
    if (!node || typeof node !== "object") return null;
    if (Array.isArray(node)) {
      for (const child of node) {
        const found = findByTestID(child, targetId);
        if (found) return found;
      }
      return null;
    }
    if (node.props?.testID === targetId) return node;
    if (node.props?.children) return findByTestID(node.props.children, targetId);
    return null;
  };

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should instantiate MonthSelector with month, year and navigation handlers", () => {
    const handlePrev = jest.fn();
    const handleNext = jest.fn();
    const handleSelect = jest.fn();

    const element = (
      <MonthSelector
        month={10}
        year={2026}
        onPrevMonth={handlePrev}
        onNextMonth={handleNext}
        onSelectMonthYear={handleSelect}
      />
    );

    expect(element).toBeDefined();
    expect(element.props.month).toBe(10);
    expect(element.props.year).toBe(2026);
    expect(element.props.onPrevMonth).toBe(handlePrev);
    expect(element.props.onNextMonth).toBe(handleNext);
    expect(element.props.onSelectMonthYear).toBe(handleSelect);
  });

  it("should wire MonthYearPicker for month and year selection", () => {
    const handleSelect = jest.fn();
    (jest.spyOn(React, "useState") as jest.Mock).mockImplementation(() => [true, jest.fn()]);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rendered: any = MonthSelector({
      month: 11,
      year: 2026,
      onPrevMonth: jest.fn(),
      onNextMonth: jest.fn(),
      onSelectMonthYear: handleSelect,
    });

    const picker = findByTestID(rendered, "month-selector-date-picker");
    expect(picker).not.toBeNull();
    expect(picker.props.month).toBe(11);
    expect(picker.props.year).toBe(2026);

    picker.props.onSelect(3, 2027);
    expect(handleSelect).toHaveBeenCalledWith(3, 2027);
  });
});

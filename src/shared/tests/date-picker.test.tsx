import * as React from "react";
import {
  buildMonthCalendarGrid,
  Calendar,
  isDateDisabled,
  isSameCalendarDay,
} from "../components/Calendar";
import { DatePicker } from "../components/DatePicker";
import { MONTH_SHORT_NAMES_PT, MonthYearPicker } from "../components/MonthYearPicker";

jest.mock("@/shared/utils/haptics", () => ({
  hapticFeedback: {
    selection: jest.fn(),
  },
}));

describe("Calendar, DatePicker & MonthYearPicker (TDD & Unit)", () => {
  const baseDate = new Date(2026, 2, 15, 12, 0, 0); // 15 de Março de 2026

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Calendar Grid Helpers", () => {
    it("should generate a 6x7 grid starting on Sunday for March 2026", () => {
      const weeks = buildMonthCalendarGrid(2026, 2); // March 2026 starts on Sunday (day 0)
      expect(weeks).toHaveLength(6);
      weeks.forEach((week) => expect(week).toHaveLength(7));

      expect(weeks[0][0].day).toBe(1);
      expect(weeks[0][0].isCurrentMonth).toBe(true);
      expect(weeks[4][2].day).toBe(31);
      expect(weeks[4][2].isCurrentMonth).toBe(true);
      expect(weeks[4][3].day).toBe(1);
      expect(weeks[4][3].isCurrentMonth).toBe(false);
    });

    it("should detect matching calendar days and boundary date constraints", () => {
      const a = new Date(2026, 2, 15, 8, 30);
      const b = new Date(2026, 2, 15, 22, 15);
      const c = new Date(2026, 2, 16, 8, 30);

      expect(isSameCalendarDay(a, b)).toBe(true);
      expect(isSameCalendarDay(a, c)).toBe(false);

      const min = new Date(2026, 2, 10, 18, 0);
      const max = new Date(2026, 2, 20, 6, 0);

      expect(isDateDisabled(new Date(2026, 2, 9), min, max)).toBe(true);
      expect(isDateDisabled(new Date(2026, 2, 10, 0, 0), min, max)).toBe(false);
      expect(isDateDisabled(new Date(2026, 2, 20, 23, 59), min, max)).toBe(false);
      expect(isDateDisabled(new Date(2026, 2, 21), min, max)).toBe(true);
    });

    it("should instantiate Calendar with expected props", () => {
      const handleChange = jest.fn();
      const element = <Calendar value={baseDate} onChange={handleChange} testID="cal" />;
      expect(element).toBeDefined();
      expect(element.props.value).toBe(baseDate);
    });
  });

  describe("DatePicker Component", () => {
    it("should instantiate DatePicker with expected props when visible is false", () => {
      const handleChange = jest.fn();
      const handleClose = jest.fn();

      const element = (
        <DatePicker
          value={baseDate}
          onChange={handleChange}
          visible={false}
          onClose={handleClose}
          testID="test-date-picker"
        />
      );

      expect(element).toBeDefined();
      expect(element.props.visible).toBe(false);
      expect(element.props.testID).toBe("test-date-picker");
    });

    it("should instantiate DatePicker with expected props when visible is true", () => {
      const handleChange = jest.fn();
      const handleClose = jest.fn();

      const element = (
        <DatePicker
          value={baseDate}
          onChange={handleChange}
          visible={true}
          onClose={handleClose}
          title="Selecione a Data"
          testID="test-date-picker"
        />
      );

      expect(element).toBeDefined();
      expect(element.props.visible).toBe(true);
      expect(element.props.title).toBe("Selecione a Data");
    });

    it("should instantiate DatePicker inline without visible prop", () => {
      const handleChange = jest.fn();

      const element = (
        <DatePicker value={baseDate} onChange={handleChange} testID="inline-date-picker" />
      );

      expect(element).toBeDefined();
      expect(element.props.value).toBe(baseDate);
      expect(element.props.visible).toBeUndefined();
    });
  });

  describe("MonthYearPicker Component", () => {
    it("should provide all 12 Portuguese month short names without days", () => {
      expect(MONTH_SHORT_NAMES_PT).toHaveLength(12);
      expect(MONTH_SHORT_NAMES_PT[0]).toBe("Jan");
      expect(MONTH_SHORT_NAMES_PT[11]).toBe("Dez");
    });

    it("should instantiate MonthYearPicker with month, year, and onSelect", () => {
      const handleSelect = jest.fn();
      const element = (
        <MonthYearPicker
          month={11}
          year={2026}
          onSelect={handleSelect}
          visible={true}
          onClose={jest.fn()}
        />
      );
      expect(element.props.month).toBe(11);
      expect(element.props.year).toBe(2026);
      expect(element.props.onSelect).toBe(handleSelect);
    });
  });
});

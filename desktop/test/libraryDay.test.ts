import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { dayLabel } from "../src/routes/Library";

const t = ((key: string) => key) as Parameters<typeof dayLabel>[0];
const format = { dateTime: () => "calendar date" } as unknown as Parameters<typeof dayLabel>[1];
// What use-intl's format.dateTime does with the options, in English.
const intl = {
  dateTime: (date: Date, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", options).format(date),
} as unknown as Parameters<typeof dayLabel>[1];

describe("recording library calendar labels", () => {
  beforeEach(() => {
    vi.stubEnv("TZ", "America/New_York");
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it("does not include late Saturday in yesterday after the spring clock change", () => {
    vi.setSystemTime(new Date(2026, 2, 9, 12));
    expect(new Date(2026, 2, 7, 23, 30).getTimezoneOffset()).toBe(300);
    expect(new Date(2026, 2, 9).getTimezoneOffset()).toBe(240);
    expect(dayLabel(t, format, new Date(2026, 2, 7, 23, 30).getTime())).toBe("calendar date");
    expect(dayLabel(t, format, new Date(2026, 2, 8).getTime())).toBe("yesterday");
    expect(dayLabel(t, format, new Date(2026, 2, 9).getTime())).toBe("today");
  });

  it("names the year of a recording from an earlier year", () => {
    vi.setSystemTime(new Date(2026, 11, 3, 12));
    expect(dayLabel(t, intl, new Date(2026, 11, 1, 10).getTime())).toBe("Tuesday, December 1");
    expect(dayLabel(t, intl, new Date(2025, 11, 1, 10).getTime())).toBe("Monday, December 1, 2025");
    // The same weekday and date six years apart must not share a heading.
    expect(dayLabel(t, intl, new Date(2020, 11, 3, 10).getTime())).toBe("Thursday, December 3, 2020");
  });

  it("names the year of last December early in January", () => {
    vi.setSystemTime(new Date(2027, 0, 2, 12));
    expect(dayLabel(t, intl, new Date(2027, 0, 1, 9).getTime())).toBe("yesterday");
    expect(dayLabel(t, intl, new Date(2026, 11, 31, 9).getTime())).toBe("Thursday, December 31, 2026");
  });

  it("includes early Sunday in yesterday after the autumn clock change", () => {
    vi.setSystemTime(new Date(2026, 10, 2, 12));
    expect(new Date(2026, 10, 1, 0, 30).getTimezoneOffset()).toBe(240);
    expect(new Date(2026, 10, 2).getTimezoneOffset()).toBe(300);
    expect(dayLabel(t, format, new Date(2026, 10, 1, 0, 30).getTime())).toBe("yesterday");
  });
});

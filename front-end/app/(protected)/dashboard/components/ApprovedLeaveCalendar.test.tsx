import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Requests } from "@/types/types";
import ApprovedLeaveCalendar from "./ApprovedLeaveCalendar";

const { setEvents } = vi.hoisted(() => ({
  setEvents: vi.fn(),
}));

vi.mock("@schedule-x/calendar", () => ({
  createViewMonthGrid: () => "month-grid",
}));

vi.mock("@schedule-x/react", () => ({
  useCalendarApp: (options: {
    events: Array<{
      id: string;
      title: string;
      calendarId: string;
      halfDay: boolean;
      start: { toString: () => string };
      end: { toString: () => string };
    }>;
  }) => ({
    events: { set: setEvents },
    testEvents: options.events,
  }),
  ScheduleXCalendar: ({
    calendarApp,
  }: {
    calendarApp: {
      testEvents: Array<{
        id: string;
        title: string;
        calendarId: string;
        halfDay: boolean;
        start: { toString: () => string };
        end: { toString: () => string };
      }>;
    };
  }) => (
    <div>
      {calendarApp.testEvents.map((event) => (
        <div key={event.id}>
          {`${event.title}|${event.calendarId}|${String(event.halfDay)}|${event.start.toString()}|${event.end.toString()}`}
        </div>
      ))}
    </div>
  ),
}));

describe("ApprovedLeaveCalendar", () => {
  beforeEach(() => {
    setEvents.mockClear();
  });

  it("Перетворює схвалені відпустки на події в календарі й оновлює календар", () => {
    const requests: Requests = [
      {
        _id: "day-request",
        status: "approved",
        type: "day",
        teamId: "team-1",
        userId: "user-1",
        startDate: new Date("2027-01-04T00:00:00.000Z"),
        endDate: new Date("2027-01-05T00:00:00.000Z"),
        author: {
          _id: "user-1",
          firstName: "Ada",
          lastName: "Lovelace",
          email: "ada@example.com",
        },
      },
      {
        _id: "sick-request",
        status: "approved",
        type: "sick",
        teamId: "team-1",
        userId: "user-2",
        startDate: new Date("2027-02-10T00:00:00.000Z"),
        endDate: new Date("2027-02-10T00:00:00.000Z"),
        halfDay: true,
      },
    ];

    render(<ApprovedLeaveCalendar requests={requests} />);

    expect(
      screen.getByText(
        "Ada Lovelace - Відпустка|day|false|2027-01-04|2027-01-05"
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Лікарняний - Половина дня|sick|true|2027-02-10|2027-02-10"
      )
    ).toBeInTheDocument();
    expect(setEvents).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ id: "day-request", calendarId: "day" }),
        expect.objectContaining({ id: "sick-request", calendarId: "sick" }),
      ])
    );
  });
});

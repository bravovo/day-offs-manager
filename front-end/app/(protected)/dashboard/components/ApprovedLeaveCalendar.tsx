"use client";

import { createViewMonthGrid } from "@schedule-x/calendar";
import { ScheduleXCalendar, useCalendarApp } from "@schedule-x/react";
import type { Requests } from "@/types/types";
import { useEffect, useMemo } from "react";
import "temporal-polyfill/global";

interface ApprovedLeaveCalendarProps {
  requests: Requests;
}

interface MonthGridEventProps {
  calendarEvent: {
    calendarId?: string;
    halfDay?: boolean;
    title?: string;
  };
  hasStartDate: boolean;
}

function toCalendarDate(value: Date | string) {
  const date = value instanceof Date ? value.toISOString() : value;
  return Temporal.PlainDate.from(date.slice(0, 10));
}

function MonthGridEvent({ calendarEvent, hasStartDate }: MonthGridEventProps) {
  const colorName = calendarEvent.calendarId === "sick" ? "sick" : "day";
  const title = calendarEvent.title ?? "";

  return (
    <div
      className={`h-full w-full px-1 ${
        calendarEvent.halfDay ? "border-b-2 border-b-teal-900" : ""
      }`}
      title={title}
      style={{
        backgroundColor: `var(--sx-color-${colorName}-container)`,
        borderBottom: calendarEvent.halfDay
          ? "border-b-2 border-b-teal-900"
          : undefined,
        borderInlineStart: hasStartDate
          ? `4px solid var(--sx-color-${colorName})`
          : undefined,
        color: `var(--sx-color-on-${colorName}-container)`,
      }}
    >
      {title}
    </div>
  );
}

const customComponents = { monthGridEvent: MonthGridEvent };

export default function ApprovedLeaveCalendar({
  requests,
}: ApprovedLeaveCalendarProps) {
  const events = useMemo(
    () =>
      requests.map((request) => {
        const authorName = request.author
          ? `${request.author.firstName} ${request.author.lastName}`
          : "";
        const leaveType = request.type === "day" ? "Відпустка" : "Лікарняний";
        const halfDay = request.halfDay ? " - Половина дня" : "";

        return {
          id: request._id,
          title: [authorName, `${leaveType}${halfDay}`]
            .filter(Boolean)
            .join(" - "),
          calendarId: request.type === "day" ? "day" : "sick",
          halfDay: Boolean(request.halfDay),
          start: toCalendarDate(request.startDate),
          end: toCalendarDate(request.endDate),
        };
      }),
    [requests]
  );

  const calendar = useCalendarApp({
    views: [createViewMonthGrid()],
    defaultView: "month-grid",
    firstDayOfWeek: 1,
    locale: "uk-UA",
    events,
    calendars: {
      day: {
        colorName: "day",
        lightColors: {
          main: "#ccfbf1",
          container: "#ccfbf1",
          onContainer: "#000000",
        },
      },
      sick: {
        colorName: "sick",
        lightColors: {
          main: "#fef3c7",
          container: "#fef3c7",
          onContainer: "#000000",
        },
      },
    },
  });

  useEffect(() => {
    calendar?.events.set(events);
  }, [calendar, events]);

  return (
    <section className="w-full justify-center">
      <ScheduleXCalendar
        calendarApp={calendar}
        customComponents={customComponents}
      />
    </section>
  );
}

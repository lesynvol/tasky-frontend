import type { CalendarDay } from "../types";
import { api } from "./client";

export const calendarApi = {
	getMonth: (month: number, year: number) =>
		api.get<CalendarDay[]>(`/calendar?month=${month}&year=${year}`),
};

import type { Event } from "../types";
import { api } from "./client";

export const eventsApi = {
	getAll: () => api.get<Event[]>("/events"),

	create: (data: Partial<Event>) => api.post<Event>("/events", data),

	update: (id: string, data: Partial<Event>) =>
		api.patch<Event>(`/events/${id}`, data),

	delete: (id: string) => api.delete(`/events/${id}`),
};

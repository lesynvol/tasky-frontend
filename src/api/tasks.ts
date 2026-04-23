import type { Task } from "../types";
import { api } from "./client";

export const taskApi = {
	getAll: (params?: Record<string, string>) => {
		const query = params ? "?" + new URLSearchParams(params).toString() : "";
		return api.get<Task[]>(`/tasks${query}`);
	},

	getArchive: (params?: Record<string, string>) => {
		const query = params ? "?" + new URLSearchParams(params).toString() : "";
		return api.get<Task[]>(`/tasks/archive${query}`);
	},

	getById: (id: string) => api.get<Task>(`/tasks/${id}`),

	create: (data: Partial<Task>) => api.post<Task>("/tasks", data),

	update: (id: string, data: Partial<Task>) =>
		api.patch<Task>(`/tasks/${id}`, data),

	delete: (id: string) => api.delete(`/tasks/${id}`),

	clearArchive: () => api.delete("/tasks/archive"),
};

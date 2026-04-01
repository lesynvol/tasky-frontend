import type { DailyLog } from "../types";
import { api } from "./client";

export const dailyApi = {
	getByDate: (date: string) => api.get<DailyLog>(`/daily?date=${date}`),

	create: (data: { date: string; dailyGoal: number }) =>
		api.post<DailyLog>("/daily", data),

	updateGoal: (id: string, dailyGoal: number) =>
		api.patch<DailyLog>(`/daily/${id}`, { dailyGoal }),

	addTask: (id: string, taskId: string) =>
		api.post(`/daily/${id}/tasks`, { taskId }),

	toggleTask: (id: string, taskId: string, isDone: boolean) =>
		api.patch(`/daily/${id}/tasks/${taskId}`, { isDone }),

	removeTask: (id: string, taskId: string) =>
		api.delete(`/daily/${id}/tasks/${taskId}`),
};

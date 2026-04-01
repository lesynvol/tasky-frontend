import type { Category } from "../types";
import { api } from "./client";

export const categoriesApi = {
	getAll: () => api.get<Category[]>("/categories"),

	create: (name: string) => api.post<Category>("/categories", { name }),

	update: (id: string, name: string) =>
		api.patch<Category>(`/categories/${id}`, { name }),

	delete: (id: string, force = false) =>
		api.delete(`/categories/${id}${force ? "?force=true" : ""}`),
};

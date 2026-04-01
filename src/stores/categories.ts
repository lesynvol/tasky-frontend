import { defineStore } from "pinia";
import { ref } from "vue";
import { categoriesApi } from "@/api/categories";
import type { Category } from "@/types";

export const useCategoriesStore = defineStore("categories", () => {
	const categories = ref<Category[]>([]);

	async function fetchCategories() {
		categories.value = await categoriesApi.getAll();
	}

	async function createCategory(name: string) {
		const category = await categoriesApi.create(name);
		categories.value.push(category);
		return category;
	}

	async function updateCategory(id: string, name: string) {
		const updated = await categoriesApi.update(id, name);
		const index = categories.value.findIndex((c) => c.id === id);
		if (index !== -1) categories.value[index] = updated;
		return updated;
	}

	async function deleteCategory(id: string, force = false) {
		await categoriesApi.delete(id, force);
		categories.value = categories.value.filter((c) => c.id !== id);
	}

	return {
		categories,
		fetchCategories,
		createCategory,
		updateCategory,
		deleteCategory,
	};
});

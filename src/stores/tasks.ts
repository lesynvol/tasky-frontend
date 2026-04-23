import { defineStore } from "pinia";
import { ref } from "vue";
import { taskApi } from "@/api/tasks";
import type { Task } from "@/types";

export const useTaskStore = defineStore("tasks", () => {
	const tasks = ref<Task[]>([]);
	const archive = ref<Task[]>([]);
	const loading = ref(false);

	async function fetchTasks(params?: Record<string, string>) {
		loading.value = true;
		loadingDelayed.value = false;

		loadingTimer = setTimeout(() => {
			if (loading.value) loadingDelayed.value = true;
		}, 300);

		try {
			tasks.value = await taskApi.getAll(params);
		} finally {
			loading.value = false;
			loadingDelayed.value = false;
			if (loadingTimer) clearTimeout(loadingTimer);
		}
	}

	async function fetchArchive(params?: Record<string, string>) {
		loading.value = true;
		try {
			archive.value = await taskApi.getArchive(params);
		} finally {
			loading.value = false;
		}
	}

	async function createTask(data: Partial<Task>) {
		const task = await taskApi.create(data);
		tasks.value.unshift(task);
		return task;
	}

	async function updateTask(id: string, data: Partial<Task>) {
		const updated = await taskApi.update(id, data);
		const index = tasks.value.findIndex((t) => t.id === id);
		if (index !== -1) {
			if (updated.status === "done") {
				tasks.value.splice(index, 1);
			} else {
				tasks.value[index] = updated;
			}
		}
		return updated;
	}

	async function deleteTask(id: string) {
		await taskApi.delete(id);
		tasks.value = tasks.value.filter((t) => t.id !== id);
	}

	async function clearArchive() {
		await taskApi.clearArchive();
		archive.value = [];
	}

	const loadingDelayed = ref(false);
	let loadingTimer: ReturnType<typeof setTimeout> | null = null;

	return {
		tasks,
		archive,
		loading,
		loadingDelayed,
		fetchTasks,
		fetchArchive,
		createTask,
		updateTask,
		deleteTask,
		clearArchive,
	};
});

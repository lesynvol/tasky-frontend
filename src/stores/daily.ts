import { defineStore } from "pinia";
import { ref } from "vue";
import { dailyApi } from "@/api/daily";
import type { DailyLog } from "@/types";

export const useDailyStore = defineStore("daily", () => {
	const dailyLog = ref<DailyLog | null>(null);
	const loading = ref(false);

	async function fetchByDate(date: string) {
		loading.value = true;
		try {
			dailyLog.value = await dailyApi.getByDate(date);
		} catch {
			dailyLog.value = null;
		} finally {
			loading.value = false;
		}
	}

	async function createLog(date: string, dailyGoal: number) {
		dailyLog.value = await dailyApi.create({ date, dailyGoal });
	}

	async function updateGoal(dailyGoal: number) {
		if (!dailyLog.value) return;
		dailyLog.value = await dailyApi.updateGoal(dailyLog.value.id, dailyGoal);
	}

	async function addTask(taskId: string) {
		if (!dailyLog.value) return;
		const dailyTask = await dailyApi.addTask(dailyLog.value.id, taskId);
		dailyLog.value.dailyTasks.push(dailyTask as never);
	}

	async function toggleTask(taskId: string, isDone: boolean) {
		if (!dailyLog.value) return;
		await dailyApi.toggleTask(dailyLog.value.id, taskId, isDone);
		const task = dailyLog.value.dailyTasks.find((t) => t.taskId === taskId);
		if (task) task.isDone = isDone;
	}

	async function removeTask(taskId: string) {
		if (!dailyLog.value) return;
		await dailyApi.removeTask(dailyLog.value.id, taskId);
		dailyLog.value.dailyTasks = dailyLog.value.dailyTasks.filter(
			(t) => t.taskId !== taskId,
		);
	}

	return {
		dailyLog,
		loading,
		fetchByDate,
		createLog,
		updateGoal,
		addTask,
		toggleTask,
		removeTask,
	};
});

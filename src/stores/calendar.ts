import { defineStore } from "pinia";
import { ref } from "vue";
import { calendarApi } from "@/api/calendar";
import type { CalendarDay } from "@/types";

export const useCalendarStore = defineStore("calendar", () => {
	const calendarData = ref<CalendarDay[]>([]);
	const loading = ref(false);

	async function fetchMonth(month: number, year: number) {
		loading.value = true;
		try {
			calendarData.value = await calendarApi.getMonth(month, year);
		} finally {
			loading.value = false;
		}
	}

	return { calendarData, loading, fetchMonth };
});

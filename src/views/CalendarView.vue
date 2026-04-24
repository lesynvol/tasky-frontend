<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import AppLayout from "../components/layout/AppLayout.vue";
import LoadingSpinner from "../components/ui/LoadingSpinner.vue";
import { useCalendarStore } from "../stores/calendar";
import { useDailyStore } from "../stores/daily";
import type { CalendarDay } from "../types";

const calendarStore = useCalendarStore();
const dailyStore = useDailyStore();
const router = useRouter();

const today = new Date();
const currentMonth = ref(today.getMonth() + 1);
const currentYear = ref(today.getFullYear());

const monthName = computed(() => {
	return new Date(currentYear.value, currentMonth.value - 1).toLocaleString(
		"en-US",
		{ month: "long", year: "numeric" },
	);
});

const daysInMonth = computed(() => {
	return new Date(currentYear.value, currentMonth.value, 0).getDate();
});

const allDays = computed(() => {
	const calMap = new Map<string, CalendarDay>();
	for (const day of calendarStore.calendarData) {
		const key = new Date(day.date).getDate().toString();
		calMap.set(key, day);
	}

	return Array.from({ length: daysInMonth.value }, (_, i) => {
		const dayNum = i + 1;
		const dateObj = new Date(currentYear.value, currentMonth.value - 1, dayNum);
		const key = dayNum.toString();
		const data = calMap.get(key);
		const isToday =
			dayNum === today.getDate() &&
			currentMonth.value === today.getMonth() + 1 &&
			currentYear.value === today.getFullYear();
		const isFuture = dateObj > today;

		return {
			day: dayNum,
			date: dateObj.toISOString().split("T")[0] ?? "",
			data,
			isToday,
			isFuture,
		};
	});
});

function getColor(day: (typeof allDays.value)[0]) {
	if (day.isFuture || !day.data) return { bg: "#e0e0e0", text: "#9ca3af" };

	const colors: Record<string, { bg: string; text: string }> = {
		red: { bg: "#e74c3c", text: "#ffffff" },
		yellow: { bg: "#f39c12", text: "#ffffff" },
		orange: { bg: "#e67e22", text: "#ffffff" },
		green: { bg: "#27ae60", text: "#ffffff" },
		gray: { bg: "#4a5a52", text: "#ffffff" },
		empty: { bg: "#e0e0e0", text: "#9ca3af" },
	};

	return colors[day.data.color] ?? { bg: "#e0e0e0", text: "#9ca3af" };
}

async function prevMonth() {
	if (currentMonth.value === 1) {
		currentMonth.value = 12;
		currentYear.value--;
	} else {
		currentMonth.value--;
	}
	await loadCalendar();
}

async function nextMonth() {
	if (currentMonth.value === 12) {
		currentMonth.value = 1;
		currentYear.value++;
	} else {
		currentMonth.value++;
	}
	await loadCalendar();
}

async function loadCalendar() {
	await calendarStore.fetchMonth(currentMonth.value, currentYear.value);
}

async function handleDayClick(day: (typeof allDays.value)[0]) {
	if (day.isFuture || !day.data) return;
	await dailyStore.fetchByDate(day.date);
	router.push({ name: "today" });
}

onMounted(loadCalendar);
</script>

<template>
  <AppLayout>
    <div class="px-4 md:px-8 py-6">
      <!-- Header -->
      <div class="flex items-center justify-center gap-6 mb-8">
        <button
          class="text-lg font-bold cursor-pointer transition-all hover:scale-110 px-3 py-1 rounded-full hover:brightness-95"
          style="color: #3d5a47; background-color: #c8ddd0"
          @click="prevMonth"
        >
          &lt;&lt;
        </button>
        <h1 class="text-2xl font-bold" style="color: #3d5a47">
          {{ monthName }}
        </h1>
        <button
          class="text-lg font-bold cursor-pointer transition-all hover:scale-110 px-3 py-1 rounded-full hover:brightness-95"
          style="color: #3d5a47; background-color: #c8ddd0"
          @click="nextMonth"
        >
          &gt;&gt;
        </button>
      </div>

      <!-- Loading -->
      <LoadingSpinner v-if="calendarStore.loading" />

      <!-- Calendar grid -->
      <div
        v-else
        class="grid gap-1.5 mx-auto"
        style="grid-template-columns: repeat(7, 1fr); max-width: 750px"
      >
        <div
          v-for="day in allDays"
          :key="day.day"
          class="flex flex-col items-center justify-center transition-transform"
          :class="[
            !day.isFuture && day.data
              ? 'cursor-pointer hover:scale-105'
              : 'cursor-default',
            'rounded-full sm:rounded-2xl aspect-square sm:aspect-square p-1',
          ]"
          :style="{
            backgroundColor: getColor(day).bg,
            color: getColor(day).text,
          }"
          @click="handleDayClick(day)"
        >
          <span class="text-xs sm:text-sm font-bold leading-tight">
            {{ String(day.day).padStart(2, "0") }}
          </span>
          <span
            v-if="day.data"
            class="text-xs leading-tight mt-0.5 hidden sm:block"
          >
            {{ day.data.doneTasks }} / {{ day.data.dailyGoal }}
          </span>
          <span
            v-if="day.data"
            class="text-xs leading-tight mt-0.5 sm:hidden"
            style="font-size: 9px"
          >
            {{ day.data.doneTasks }}/{{ day.data.dailyGoal }}
          </span>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

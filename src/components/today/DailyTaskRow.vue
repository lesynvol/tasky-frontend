<script setup lang="ts">
import { computed } from "vue";
import { useDailyStore } from "../../stores/daily";
import type { DailyTask } from "../../types";

const props = defineProps<{
	dailyTask: DailyTask;
}>();

const dailyStore = useDailyStore();

const progress = computed(() => {
	const subtasks = props.dailyTask.task.subtasks;
	if (!subtasks.length) return 0;
	const done = subtasks.filter((s) => s.isDone).length;
	return Math.round((done / subtasks.length) * 100);
});

const priorityLabel: Record<string, string> = {
	low: "Low",
	medium: "Medium",
	high: "High",
};

const sizeLabel: Record<string, string> = {
	small: "Small",
	medium: "Medium",
	large: "Large",
};

async function toggle() {
	await dailyStore.toggleTask(props.dailyTask.taskId, !props.dailyTask.isDone);
}
</script>

<template>
  <div
    class="flex items-center gap-3 py-3 border-b"
    style="border-color: #e8f0eb"
  >
    <!-- Checkbox -->
    <button
      class="w-5 h-5 rounded shrink-0 grid place-items-center cursor-pointer transition-all"
      :style="{
        backgroundColor: dailyTask.isDone ? '#6a9a7e' : 'transparent',
        border: dailyTask.isDone ? 'none' : '1.5px solid #9ca3af',
      }"
      @click="toggle"
    >
      <svg
        v-if="dailyTask.isDone"
        width="10"
        height="10"
        viewBox="0 0 10 10"
        fill="none"
      >
        <path
          d="M1.5 5L4 7.5L8.5 2.5"
          stroke="white"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>

    <!-- Title -->
    <span
      class="text-sm flex-1 truncate"
      :style="{
        color: dailyTask.isDone ? '#9ca3af' : '#3d5a47',
        textDecoration: dailyTask.isDone ? 'line-through' : 'none',
      }"
    >
      {{ dailyTask.task.title }}
    </span>

    <!-- Category icon -->
    <span class="text-xs shrink-0 hidden sm:block" style="color: #6a9a7e"
      >⊞</span
    >

    <!-- Category name -->
    <span
      class="text-sm shrink-0 hidden md:block"
      style="color: #4a5a52; min-width: 80px"
    >
      {{ dailyTask.task.category?.name ?? "—" }}
    </span>

    <!-- Priority -->
    <span
      class="text-sm shrink-0 hidden lg:block"
      style="color: #4a5a52; min-width: 60px"
    >
      {{ priorityLabel[dailyTask.task.priority] }}
    </span>

    <!-- Deadline -->
    <span
      class="text-sm shrink-0 hidden lg:block"
      style="color: #4a5a52; min-width: 80px"
    >
      {{
        dailyTask.task.deadline
          ? new Date(dailyTask.task.deadline).toLocaleDateString("uk-UA")
          : "—"
      }}
    </span>

    <!-- Size -->
    <span
      class="text-sm shrink-0 hidden xl:block"
      style="color: #4a5a52; min-width: 50px"
    >
      {{ sizeLabel[dailyTask.task.size] }}
    </span>

    <!-- Progress -->
    <span
      class="text-sm font-semibold shrink-0"
      style="color: #6a9a7e; min-width: 40px; text-align: right"
    >
      {{ progress }}%
    </span>
  </div>
</template>

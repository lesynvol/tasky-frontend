<script setup lang="ts">
import { computed, ref } from "vue";
import type { Task } from "../../types";
import ConfirmModal from "../ui/ConfirmModal.vue";

const props = defineProps<{
	task: Task;
	dark?: boolean;
	faded?: boolean;
}>();

const emit = defineEmits<{
	delete: [id: string];
	open: [id: string];
}>();

const confirmOpen = ref(false);

const progress = computed(() => {
	if (!props.task.subtasks.length) return 0;
	const done = props.task.subtasks.filter((s) => s.isDone).length;
	return Math.round((done / props.task.subtasks.length) * 100);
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
</script>

<template>
  <div
    class="relative rounded-2xl p-4 cursor-pointer transition-transform hover:scale-[1.02] flex flex-col gap-2"
    :style="{
      backgroundColor: dark ? '#4a5a52' : '#e8c445',
      color: dark ? '#ffffff' : '#3d5a47',
      minHeight: '160px',
      opacity: faded ? '0.6' : '1',
    }"
    @click="emit('open', task.id)"
  >
    <!-- Delete button -->
    <button
      class="absolute top-3 right-3 w-6 h-6 rounded-full grid place-items-center cursor-pointer hover:opacity-80 transition-opacity text-white"
      :style="{ backgroundColor: dark ? '#6a9a7e' : '#3d5a47' }"
      @click.stop="confirmOpen = true"
    >
      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
        <path
          d="M1 1L9 9M9 1L1 9"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
        />
      </svg>
    </button>

    <!-- Title -->
    <p class="font-bold text-base pr-6">{{ task.title }}</p>

    <!-- Details -->
    <div class="text-sm opacity-80 flex flex-col gap-0.5">
      <p>{{ task.category?.name ?? "No category" }}</p>
      <p>{{ priorityLabel[task.priority] }}</p>
      <p v-if="task.deadline">
        {{ new Date(task.deadline).toLocaleDateString() }}
      </p>
    </div>

    <!-- Progress -->
    <p class="text-sm font-semibold mt-auto">{{ progress }}%</p>
  </div>

  <ConfirmModal
    :open="confirmOpen"
    @confirm="
      () => {
        emit('delete', task.id);
        confirmOpen = false;
      }
    "
    @cancel="confirmOpen = false"
  />
</template>

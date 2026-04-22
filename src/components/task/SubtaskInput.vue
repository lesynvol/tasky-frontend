<script setup lang="ts">
import { ref } from "vue";

const props = defineProps<{
	modelValue: { title: string; isDone: boolean }[];
}>();

const emit = defineEmits<{
	"update:modelValue": [value: { title: string; isDone: boolean }[]];
}>();

const newSubtask = ref("");

function add() {
	if (!newSubtask.value.trim()) return;
	emit("update:modelValue", [
		...props.modelValue,
		{ title: newSubtask.value.trim(), isDone: false },
	]);
	newSubtask.value = "";
}

function toggle(index: number) {
	const updated = [...props.modelValue];
	const item = updated[index];
	if (item) item.isDone = !item.isDone;
	emit("update:modelValue", updated);
}

function remove(index: number) {
	emit(
		"update:modelValue",
		props.modelValue.filter((_, i) => i !== index),
	);
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <!-- Інпут -->
    <div class="flex items-center gap-2">
      <input
        v-model="newSubtask"
        type="text"
        placeholder="Subtask name"
        class="flex-1 px-4 py-2.5 rounded-full text-sm outline-none"
        style="border: 1.5px solid #c8ddd0; color: #3d5a47"
        @keydown.enter="add"
      />
      <button
        class="w-9 h-9 rounded-full flex items-center justify-center text-xl cursor-pointer transition-all hover:brightness-95 shrink-0"
        style="background-color: #6a9a7e; color: white"
        @click="add"
      >
        +
      </button>
    </div>

    <!-- Список підзадач у два стовпці -->
    <div class="grid grid-cols-2 gap-x-4 gap-y-2">
      <div
        v-for="(subtask, index) in modelValue"
        :key="index"
        class="flex items-center gap-2 group"
      >
        <!-- Чекбокс -->
        <button
          class="w-5 h-5 rounded shrink-0 flex items-center justify-center cursor-pointer transition-all"
          :style="{
            backgroundColor: subtask.isDone ? '#6a9a7e' : 'transparent',
            border: subtask.isDone ? 'none' : '1.5px solid #9ca3af',
          }"
          @click="toggle(index)"
        >
          <span v-if="subtask.isDone" style="font-size: 10px; color: white"
            >✓</span
          >
        </button>

        <!-- Назва -->
        <span
          class="text-sm flex-1 truncate"
          :style="{
            color: subtask.isDone ? '#9ca3af' : '#3d5a47',
            textDecoration: subtask.isDone ? 'line-through' : 'none',
          }"
        >
          {{ subtask.title }}
        </span>

        <!-- Видалити -->
        <button
          class="opacity-0 group-hover:opacity-100 text-xs cursor-pointer transition-opacity shrink-0"
          style="color: #9ca3af"
          @click="remove(index)"
        >
          ×
        </button>
      </div>
    </div>
  </div>
</template>

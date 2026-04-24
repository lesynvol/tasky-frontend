<script setup lang="ts">
import { ref } from "vue";

const props = defineProps<{
	modelValue: { id?: string; title: string; isDone: boolean }[];
}>();

const emit = defineEmits<{
	"update:modelValue": [
		value: { id?: string; title: string; isDone: boolean }[],
	];
}>();

const newSubtask = ref("");
const editingIndex = ref<number | null>(null);
const editingTitle = ref("");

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

function startEdit(index: number) {
	const item = props.modelValue[index];
	if (!item) return;
	editingIndex.value = index;
	editingTitle.value = item.title;
}

function saveEdit(index: number) {
	if (!editingTitle.value.trim()) return;
	const updated = [...props.modelValue];
	const item = updated[index];
	if (item) item.title = editingTitle.value.trim();
	emit("update:modelValue", updated);
	editingIndex.value = null;
	editingTitle.value = "";
}

function cancelEdit() {
	editingIndex.value = null;
	editingTitle.value = "";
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
        class="w-9 h-9 rounded-full grid place-items-center cursor-pointer transition-all hover:brightness-95 shrink-0"
        style="background-color: #6a9a7e; color: white"
        @click="add"
      >
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path
            d="M5 1V9M1 5H9"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
          />
        </svg>
      </button>
    </div>

    <!-- Список підзадач -->
    <div class="grid grid-cols-2 gap-x-4 gap-y-2">
      <div
        v-for="(subtask, index) in modelValue"
        :key="index"
        class="flex items-center gap-2 group"
      >
        <!-- Чекбокс -->
        <button
          class="w-5 h-5 rounded shrink-0 grid place-items-center cursor-pointer transition-all"
          :style="{
            backgroundColor: subtask.isDone ? '#6a9a7e' : 'transparent',
            border: subtask.isDone ? 'none' : '1.5px solid #9ca3af',
          }"
          @click="toggle(index)"
        >
          <svg
            v-if="subtask.isDone"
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

        <!-- Редагування або назва -->
        <template v-if="editingIndex === index">
          <input
            v-model="editingTitle"
            class="flex-1 text-sm outline-none border-b bg-transparent"
            style="border-color: #c8ddd0; color: #3d5a47"
            @keydown.enter="saveEdit(index)"
            @keydown.escape="cancelEdit"
            @blur="saveEdit(index)"
            autofocus
          />
        </template>
        <template v-else>
          <span
            class="text-sm flex-1 truncate cursor-pointer hover:opacity-70"
            :style="{
              color: subtask.isDone ? '#9ca3af' : '#3d5a47',
              textDecoration: subtask.isDone ? 'line-through' : 'none',
            }"
            @dblclick="startEdit(index)"
          >
            {{ subtask.title }}
          </span>
        </template>

        <!-- Видалити -->
        <button
          class="opacity-0 group-hover:opacity-100 w-4 h-4 rounded-full grid place-items-center cursor-pointer transition-opacity shrink-0"
          style="background-color: #9ca3af; color: white"
          @click="remove(index)"
        >
          <svg width="6" height="6" viewBox="0 0 8 8" fill="none">
            <path
              d="M1 1L7 7M7 1L1 7"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
            />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

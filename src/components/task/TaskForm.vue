<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { api } from "../../api/client";
import { taskApi } from "../../api/tasks";
import { useTaskStore } from "../../stores/tasks";
import type { TaskPriority, TaskSize, TaskStatus } from "../../types";
import CategoryPicker from "./CategoryPicker.vue";
import SubtaskInput from "./SubtaskInput.vue";

const props = defineProps<{
	taskId?: string;
}>();

const emit = defineEmits<{
	close: [];
	saved: [];
}>();

const tasksStore = useTaskStore();

const title = ref("");
const description = ref("");
const selectedCategories = ref<string[]>([]);
const size = ref<TaskSize>("small");
const priority = ref<TaskPriority>("low");
const status = ref<TaskStatus>("not_started");
const deadline = ref<string>("");
const subtasks = ref<{ id?: string; title: string; isDone: boolean }[]>([]);
const loading = ref(false);
const loadingTask = ref(false);
const error = ref("");

const isEditing = computed(() => !!props.taskId);

const progress = computed(() => {
	if (!subtasks.value.length) return 0;
	const done = subtasks.value.filter((s) => s.isDone).length;
	return Math.round((done / subtasks.value.length) * 100);
});

const allSubtasksDone = computed(
	() => subtasks.value.length > 0 && subtasks.value.every((s) => s.isDone),
);

watch(
	subtasks,
	(newSubtasks) => {
		if (
			newSubtasks.length > 0 &&
			newSubtasks.every((s) => s.isDone) &&
			status.value !== "done"
		) {
			status.value = "done" as TaskStatus;
		} else if (newSubtasks.some((s) => !s.isDone) && status.value === "done") {
			status.value = "in_progress" as TaskStatus;
		}
	},
	{ deep: true },
);

const priorityOptions: { value: TaskPriority; label: string }[] = [
	{ value: "low", label: "Low" },
	{ value: "medium", label: "Medium" },
	{ value: "high", label: "High" },
];

const statusOptions: { value: TaskStatus; label: string }[] = [
	{ value: "not_started", label: "Not started" },
	{ value: "in_progress", label: "In progress" },
	{ value: "frozen", label: "Frozen" },
];

const sizeOptions: { value: TaskSize; label: string }[] = [
	{ value: "small", label: "Small" },
	{ value: "medium", label: "Medium" },
	{ value: "large", label: "Large" },
];

onMounted(async () => {
	if (!props.taskId) return;
	loadingTask.value = true;
	try {
		const task = await taskApi.getById(props.taskId);
		title.value = task.title;
		selectedCategories.value = task.categoryId ? [task.categoryId] : [];
		size.value = task.size;
		priority.value = task.priority;
		status.value = task.status;
		deadline.value = (
			task.deadline ? new Date(task.deadline).toISOString().split("T")[0] : ""
		) as string;
		subtasks.value = task.subtasks.map((s) => ({
			id: s.id,
			title: s.title,
			isDone: s.isDone,
		}));
	} finally {
		loadingTask.value = false;
	}
});

async function save() {
	if (!title.value.trim()) {
		error.value = "Title is required";
		return;
	}

	loading.value = true;
	error.value = "";

	try {
		if (isEditing.value && props.taskId) {
			await tasksStore.updateTask(props.taskId, {
				title: title.value.trim(),
				status: status.value,
				priority: priority.value,
				size: size.value,
				deadline: deadline.value || undefined,
				categoryId: selectedCategories.value[0] ?? undefined,
			});

			for (const subtask of subtasks.value) {
				if (subtask.id) {
					await api.patch(`/tasks/${props.taskId}/subtasks/${subtask.id}`, {
						title: subtask.title,
						isDone: subtask.isDone,
					});
				} else {
					await api.post(`/tasks/${props.taskId}/subtasks`, {
						title: subtask.title,
					});
				}
			}
		} else {
			const task = await tasksStore.createTask({
				title: title.value.trim(),
				status: status.value,
				priority: priority.value,
				size: size.value,
				deadline: deadline.value || undefined,
				categoryId: selectedCategories.value[0] ?? undefined,
			});

			for (const subtask of subtasks.value) {
				await api.post(`/tasks/${task.id}/subtasks`, { title: subtask.title });
			}
		}

		emit("saved");
		emit("close");
	} catch (e) {
		error.value = e instanceof Error ? e.message : "Error saving task";
	} finally {
		loading.value = false;
	}
}
</script>

<template>
  <div class="flex flex-col gap-5">
    <!-- Loading task -->
    <div v-if="loadingTask" class="flex justify-center py-8">
      <div
        class="w-10 h-10 animate-spin"
        style="
          background-color: #6a9a7e;
          clip-path: polygon(
            50% 0%,
            61% 15%,
            79% 9%,
            79% 27%,
            96% 35%,
            85% 50%,
            96% 65%,
            79% 73%,
            79% 91%,
            61% 85%,
            50% 100%,
            39% 85%,
            21% 91%,
            21% 73%,
            4% 65%,
            15% 50%,
            4% 35%,
            21% 27%,
            21% 9%,
            39% 15%
          );
        "
      ></div>
    </div>

    <template v-else>
      <!-- Progress bar -->
      <div v-if="isEditing && subtasks.length" class="flex flex-col gap-1">
        <div
          class="flex justify-between text-xs font-medium"
          style="color: #6a9a7e"
        >
          <span>Progress</span>
          <span>{{ progress }}%</span>
        </div>
        <div
          class="w-full h-2 rounded-full overflow-hidden"
          style="background-color: #e8f0eb"
        >
          <div
            class="h-full rounded-full transition-all duration-300"
            style="background-color: #6a9a7e"
            :style="{ width: `${progress}%` }"
          ></div>
        </div>
      </div>

      <!-- All done banner -->
      <div
        v-if="allSubtasksDone"
        class="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium"
        style="background-color: #e8f0eb; color: #6a9a7e"
      >
        <span>✓</span>
        All subtasks completed — task will be archived on save
      </div>

      <!-- Error -->
      <div
        v-if="error"
        class="text-sm rounded-xl p-3"
        style="background-color: #fef2f2; color: #dc2626"
      >
        {{ error }}
      </div>

      <!-- Title -->
      <input
        v-model="title"
        type="text"
        placeholder="Task title"
        class="w-full text-lg font-semibold outline-none border-b-2 pb-2 bg-transparent"
        style="border-color: #c8ddd0; color: #3d5a47"
      />

      <!-- Description -->
      <input
        v-model="description"
        type="text"
        placeholder="Description"
        class="w-full text-sm outline-none border-b pb-2 bg-transparent"
        style="border-color: #c8ddd0; color: #4a5a52"
      />

      <!-- Categories -->
      <CategoryPicker v-model="selectedCategories" />

      <!-- Priority -->
      <div class="flex flex-col gap-2">
        <label class="text-sm font-medium" style="color: #3d5a47"
          >Priority</label
        >
        <div class="flex gap-2">
          <button
            v-for="opt in priorityOptions"
            :key="opt.value"
            class="px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all hover:brightness-95"
            :style="{
              backgroundColor: priority === opt.value ? '#6a9a7e' : '#c8ddd0',
              color: priority === opt.value ? '#ffffff' : '#3d5a47',
            }"
            @click="priority = opt.value"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <!-- Status -->
      <div class="flex flex-col gap-2">
        <label class="text-sm font-medium" style="color: #3d5a47">Status</label>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="opt in statusOptions"
            :key="opt.value"
            class="px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all hover:brightness-95"
            :style="{
              backgroundColor: status === opt.value ? '#6a9a7e' : '#c8ddd0',
              color: status === opt.value ? '#ffffff' : '#3d5a47',
            }"
            @click="status = opt.value"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <!-- Size -->
      <div class="flex flex-col gap-2">
        <label class="text-sm font-medium" style="color: #3d5a47">Size</label>
        <div class="flex gap-2">
          <button
            v-for="opt in sizeOptions"
            :key="opt.value"
            class="px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all hover:brightness-95"
            :style="{
              backgroundColor: size === opt.value ? '#6a9a7e' : '#c8ddd0',
              color: size === opt.value ? '#ffffff' : '#3d5a47',
            }"
            @click="size = opt.value"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <!-- Deadline -->
      <div class="flex flex-col gap-2">
        <label class="text-sm font-medium" style="color: #3d5a47"
          >Deadline</label
        >
        <input
          v-model="deadline"
          type="date"
          class="w-full px-4 py-2 rounded-xl text-sm outline-none cursor-pointer"
          style="border: 1.5px solid #c8ddd0; color: #3d5a47"
        />
      </div>

      <!-- Subtasks -->
      <div class="flex flex-col gap-3">
        <h3 class="text-lg font-bold" style="color: #3d5a47">Sub-tasks</h3>
        <SubtaskInput v-model="subtasks" />
      </div>

      <!-- Save button -->
      <button
        class="w-full py-3 rounded-full font-semibold text-sm cursor-pointer transition-all hover:brightness-95 disabled:opacity-50"
        style="background-color: #6a9a7e; color: white"
        :disabled="loading"
        @click="save"
      >
        {{ loading ? "Saving..." : isEditing ? "Save Changes" : "Save Task" }}
      </button>
    </template>
  </div>
</template>

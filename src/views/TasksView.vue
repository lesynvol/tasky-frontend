<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import AppLayout from "../components/layout/AppLayout.vue";
import DeadlineFilter from "../components/task/DeadlineFilter.vue";
import FilterDropdown from "../components/task/FilterDropdown.vue";
import ProgressFilter from "../components/task/ProgressFilter.vue";
import TaskCard from "../components/task/TaskCard.vue";
import TaskForm from "../components/task/TaskForm.vue";
import AppDrawer from "../components/ui/AppDrawer.vue";
import LoadingSpinner from "../components/ui/LoadingSpinner.vue";
import { useCategoriesStore } from "../stores/categories";
import { useTaskStore } from "../stores/tasks";
import type { Task } from "../types";

const router = useRouter();
const tasksStore = useTaskStore();
const categoriesStore = useCategoriesStore();

const taskDrawerOpen = ref(false);
const filtersDrawerOpen = ref(false);

const filterCategory = ref<string[]>([]);
const filterPriority = ref<string[]>([]);
const filterSize = ref<string[]>([]);
const filterStatus = ref<string[]>([]);
const sortBy = ref("");
const progressMin = ref(0);

const priorityOptions = [
	{ value: "low", label: "Low" },
	{ value: "medium", label: "Medium" },
	{ value: "high", label: "High" },
];

const sizeOptions = [
	{ value: "small", label: "Small" },
	{ value: "medium", label: "Medium" },
	{ value: "large", label: "Large" },
];

const statusOptions = [
	{ value: "not_started", label: "Not started" },
	{ value: "in_progress", label: "In progress" },
	{ value: "frozen", label: "Frozen" },
];

const categoryOptions = computed(() =>
	categoriesStore.categories.map((c) => ({ value: c.id, label: c.name })),
);

const hasActiveFilters = computed(
	() =>
		filterCategory.value.length > 0 ||
		filterPriority.value.length > 0 ||
		filterSize.value.length > 0 ||
		filterStatus.value.length > 0 ||
		sortBy.value !== "" ||
		progressMin.value > 0,
);

const tasks = computed(() => {
	let result = tasksStore.tasks;

	if (progressMin.value > 0) {
		result = result.filter((task: Task) => {
			if (!task.subtasks.length) return false;
			const done = task.subtasks.filter((s) => s.isDone).length;
			const percent = Math.round((done / task.subtasks.length) * 100);
			return percent >= progressMin.value;
		});
	}

	return result;
});

async function loadTasks() {
	const params: Record<string, string> = {};
	if (filterCategory.value.length)
		params.categoryId = filterCategory.value.join(",");
	if (filterPriority.value.length)
		params.priority = filterPriority.value.join(",");
	if (filterSize.value.length) params.size = filterSize.value.join(",");
	if (filterStatus.value.length) params.status = filterStatus.value.join(",");
	if (sortBy.value)
		params.sortBy = sortBy.value.replace("_asc", "").replace("_desc", "");
	await tasksStore.fetchTasks(params);
}

function clearFilters() {
	filterCategory.value = [];
	filterPriority.value = [];
	filterSize.value = [];
	filterStatus.value = [];
	sortBy.value = "";
	progressMin.value = 0;
	loadTasks();
}

async function handleDelete(id: string) {
	await tasksStore.deleteTask(id);
}

const editingTaskId = ref<string | null>(null);

function handleOpen(id: string) {
	editingTaskId.value = id;
}

async function onTaskSaved() {
	await loadTasks();
}

onMounted(async () => {
	await Promise.all([loadTasks(), categoriesStore.fetchCategories()]);
});
</script>

<template>
  <AppLayout>
    <div class="px-4 md:px-8 py-6">
      <!-- Header row -->
      <div class="flex items-center justify-between mb-4">
        <h1 class="text-2xl font-bold" style="color: #3d5a47">
          All your tasks:
        </h1>
        <button
          class="px-5 py-2 rounded-full text-sm font-semibold cursor-pointer hover:brightness-95 active:scale-95 transition-all"
          style="background-color: #3d5a47; color: #ffffff"
          @click="taskDrawerOpen = true"
        >
          Add Task
        </button>
      </div>

      <!-- Filters row -->
      <div class="flex items-center gap-2 mb-6">
        <!-- Десктоп фільтри -->
        <div class="hidden md:flex flex-wrap gap-2 flex-1">
          <FilterDropdown
            v-model="filterCategory"
            filter-id="category"
            label="Category"
            :options="categoryOptions"
            @update:model-value="loadTasks"
          />
          <ProgressFilter
            v-model="progressMin"
            filter-id="progress"
            @change="loadTasks"
          />
          <DeadlineFilter
            v-model="sortBy"
            filter-id="deadline"
            @update:model-value="loadTasks"
          />
          <FilterDropdown
            v-model="filterPriority"
            filter-id="priority"
            label="Priority"
            :options="priorityOptions"
            @update:model-value="loadTasks"
          />
          <FilterDropdown
            v-model="filterStatus"
            filter-id="status"
            label="State"
            :options="statusOptions"
            @update:model-value="loadTasks"
          />
          <FilterDropdown
            v-model="filterSize"
            filter-id="size"
            label="Size"
            :options="sizeOptions"
            @update:model-value="loadTasks"
          />

          <!-- Clear all -->
          <button
            v-if="hasActiveFilters"
            class="px-4 py-2 rounded-full text-sm font-semibold cursor-pointer transition-all hover:brightness-95 active:scale-95"
            style="background-color: #e74c3c; color: #ffffff"
            @click="clearFilters"
          >
            Clear all
          </button>
        </div>

        <!-- Мобільна кнопка фільтрів -->
        <div class="flex md:hidden items-center gap-2 flex-1">
          <button
            class="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold cursor-pointer transition-all hover:brightness-95"
            :style="{
              backgroundColor: hasActiveFilters ? '#4a5a52' : '#e8c445',
              color: hasActiveFilters ? '#ffffff' : '#3d5a47',
            }"
            @click="filtersDrawerOpen = true"
          >
            <span>⚙</span>
            Filters
            <span
              v-if="hasActiveFilters"
              class="px-1.5 py-0.5 rounded-full text-xs font-bold"
              style="background-color: rgba(255, 255, 255, 0.25)"
            >
              {{
                filterCategory.length +
                filterPriority.length +
                filterSize.length +
                filterStatus.length +
                (sortBy ? 1 : 0) +
                (progressMin > 0 ? 1 : 0)
              }}
            </span>
          </button>

          <button
            v-if="hasActiveFilters"
            class="px-3 py-2 rounded-full text-sm font-semibold cursor-pointer transition-all hover:brightness-95"
            style="background-color: #e74c3c; color: #ffffff"
            @click="clearFilters"
          >
            Clear
          </button>
        </div>
      </div>

      <!-- Loading -->
      <LoadingSpinner v-if="tasksStore.loadingDelayed" />

      <!-- Empty state -->
      <div
        v-else-if="!tasks.length"
        class="flex items-center justify-center py-20"
      >
        <p class="text-3xl font-bold text-center" style="color: #4a5a52">
          You have no tasks yet!
        </p>
      </div>

      <!-- Tasks grid -->
      <div v-else class="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <TaskCard
          v-for="(task, index) in tasks"
          :key="task.id"
          :task="task"
          :dark="index % 2 !== 0"
          @delete="handleDelete"
          @open="handleOpen"
        />
      </div>
    </div>

    <!-- Task drawer -->
    <AppDrawer
      :open="taskDrawerOpen || !!editingTaskId"
      :title="editingTaskId ? 'Edit Task' : 'New Task'"
      @close="
        () => {
          taskDrawerOpen = false;
          editingTaskId = null;
        }
      "
    >
      <TaskForm
        :task-id="editingTaskId ?? undefined"
        @close="
          () => {
            taskDrawerOpen = false;
            editingTaskId = null;
          }
        "
        @saved="onTaskSaved"
      />
    </AppDrawer>

    <!-- Filters drawer (мобільний) -->
    <AppDrawer
      :open="filtersDrawerOpen"
      title="Filters"
      @close="filtersDrawerOpen = false"
    >
      <div class="flex flex-col gap-3">
        <FilterDropdown
          v-model="filterCategory"
          filter-id="category-mobile"
          label="Category"
          :options="categoryOptions"
          @update:model-value="loadTasks"
        />
        <ProgressFilter
          v-model="progressMin"
          filter-id="progress-mobile"
          @change="loadTasks"
        />
        <DeadlineFilter
          v-model="sortBy"
          filter-id="deadline-mobile"
          @update:model-value="loadTasks"
        />
        <FilterDropdown
          v-model="filterPriority"
          filter-id="priority-mobile"
          label="Priority"
          :options="priorityOptions"
          @update:model-value="loadTasks"
        />
        <FilterDropdown
          v-model="filterStatus"
          filter-id="status-mobile"
          label="State"
          :options="statusOptions"
          @update:model-value="loadTasks"
        />
        <FilterDropdown
          v-model="filterSize"
          filter-id="size-mobile"
          label="Size"
          :options="sizeOptions"
          @update:model-value="loadTasks"
        />
      </div>
    </AppDrawer>
  </AppLayout>
</template>

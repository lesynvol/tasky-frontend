<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import AppLayout from "../components/layout/AppLayout.vue";
import DeadlineFilter from "../components/task/DeadlineFilter.vue";
import FilterDropdown from "../components/task/FilterDropdown.vue";
import TaskCard from "../components/task/TaskCard.vue";
import TaskForm from "../components/task/TaskForm.vue";
import AppDrawer from "../components/ui/AppDrawer.vue";
import LoadingSpinner from "../components/ui/LoadingSpinner.vue";
import { useCategoriesStore } from "../stores/categories";
import { useTaskStore } from "../stores/tasks";

const tasksStore = useTaskStore();
const categoriesStore = useCategoriesStore();

const editingTaskId = ref<string | null>(null);
const filtersDrawerOpen = ref(false);

const filterCategory = ref<string[]>([]);
const filterPriority = ref<string[]>([]);
const filterSize = ref<string[]>([]);
const sortBy = ref("");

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

const categoryOptions = computed(() =>
	categoriesStore.categories.map((c) => ({ value: c.id, label: c.name })),
);

const hasActiveFilters = computed(
	() =>
		filterCategory.value.length > 0 ||
		filterPriority.value.length > 0 ||
		filterSize.value.length > 0 ||
		sortBy.value !== "",
);

const tasks = computed(() => tasksStore.archive);

async function loadArchive() {
	const params: Record<string, string> = {};
	if (filterCategory.value.length)
		params.categoryId = filterCategory.value.join(",");
	if (filterPriority.value.length)
		params.priority = filterPriority.value.join(",");
	if (filterSize.value.length) params.size = filterSize.value.join(",");
	if (sortBy.value)
		params.sortBy = sortBy.value.replace("_asc", "").replace("_desc", "");
	await tasksStore.fetchArchive(params);
}

function clearFilters() {
	filterCategory.value = [];
	filterPriority.value = [];
	filterSize.value = [];
	sortBy.value = "";
	loadArchive();
}

async function handleClearArchive() {
	await tasksStore.clearArchive();
}

async function onTaskSaved() {
	await loadArchive();
}

onMounted(async () => {
	await Promise.all([loadArchive(), categoriesStore.fetchCategories()]);
});

async function handleDelete(id: string) {
	await tasksStore.deleteTask(id);
	await loadArchive();
}
</script>

<template>
  <AppLayout>
    <div class="px-4 md:px-8 py-6">
      <!-- Header row -->
      <div class="flex items-center justify-between mb-4">
        <h1 class="text-2xl font-bold" style="color: #3d5a47">
          All your archived tasks:
        </h1>
        <button
          class="px-5 py-2 rounded-full text-sm font-semibold cursor-pointer hover:brightness-95 active:scale-95 transition-all"
          style="background-color: #3d5a47; color: #ffffff"
          @click="handleClearArchive"
        >
          Clear All
        </button>
      </div>

      <!-- Filters row -->
      <div class="flex items-center gap-2 mb-6">
        <!-- Десктоп фільтри -->
        <div class="hidden md:flex flex-wrap gap-2 flex-1">
          <FilterDropdown
            v-model="filterCategory"
            filter-id="arch-category"
            label="Category"
            :options="categoryOptions"
            @update:model-value="loadArchive"
          />
          <DeadlineFilter
            v-model="sortBy"
            filter-id="arch-deadline"
            @update:model-value="loadArchive"
          />
          <FilterDropdown
            v-model="filterPriority"
            filter-id="arch-priority"
            label="Priority"
            :options="priorityOptions"
            @update:model-value="loadArchive"
          />
          <FilterDropdown
            v-model="filterSize"
            filter-id="arch-size"
            label="Size"
            :options="sizeOptions"
            @update:model-value="loadArchive"
          />

          <button
            v-if="hasActiveFilters"
            class="px-4 py-2 rounded-full text-sm font-semibold cursor-pointer transition-all hover:brightness-95"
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
      <LoadingSpinner v-if="tasksStore.loading" />

      <!-- Empty state -->
      <div
        v-else-if="!tasks.length"
        class="flex items-center justify-center py-20"
      >
        <p class="text-3xl font-bold text-center" style="color: #4a5a52">
          Archive is empty!
        </p>
      </div>

      <!-- Tasks grid -->
      <div v-else class="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <TaskCard
          v-for="(task, index) in tasks"
          :key="task.id"
          :task="task"
          :dark="index % 2 !== 0"
          :faded="true"
          @delete="handleDelete"
          @open="(id) => (editingTaskId = id)"
        />
      </div>
    </div>

    <!-- Edit drawer -->
    <AppDrawer
      :open="!!editingTaskId"
      title="Edit Task"
      @close="editingTaskId = null"
    >
      <TaskForm
        :task-id="editingTaskId ?? undefined"
        @close="editingTaskId = null"
        @saved="onTaskSaved"
      />
    </AppDrawer>

    <!-- Filters drawer -->
    <AppDrawer
      :open="filtersDrawerOpen"
      title="Filters"
      @close="filtersDrawerOpen = false"
    >
      <div class="flex flex-col gap-3">
        <FilterDropdown
          v-model="filterCategory"
          filter-id="arch-category-mobile"
          label="Category"
          :options="categoryOptions"
          @update:model-value="loadArchive"
        />
        <DeadlineFilter
          v-model="sortBy"
          filter-id="arch-deadline-mobile"
          @update:model-value="loadArchive"
        />
        <FilterDropdown
          v-model="filterPriority"
          filter-id="arch-priority-mobile"
          label="Priority"
          :options="priorityOptions"
          @update:model-value="loadArchive"
        />
        <FilterDropdown
          v-model="filterSize"
          filter-id="arch-size-mobile"
          label="Size"
          :options="sizeOptions"
          @update:model-value="loadArchive"
        />
      </div>
    </AppDrawer>
  </AppLayout>
</template>

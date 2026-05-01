<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import AppLayout from "../components/layout/AppLayout.vue";
import DeadlineFilter from "../components/task/DeadlineFilter.vue";
import FilterDropdown from "../components/task/FilterDropdown.vue";
import ProgressFilter from "../components/task/ProgressFilter.vue";
import DailyTaskRow from "../components/today/DailyTaskRow.vue";
import RandomizerForm from "../components/today/RandomizerForm.vue";
import AppDrawer from "../components/ui/AppDrawer.vue";
import LoadingSpinner from "../components/ui/LoadingSpinner.vue";
import { useCategoriesStore } from "../stores/categories";
import { useDailyStore } from "../stores/daily";

const dailyStore = useDailyStore();
const categoriesStore = useCategoriesStore();

const filtersDrawerOpen = ref(false);
const filterCategory = ref<string[]>([]);
const filterPriority = ref<string[]>([]);
const sortBy = ref("");
const progressMin = ref(0);
const loading = ref(false);
const showDatePicker = ref(false);

const today = new Date();
const selectedDate = ref(today.toISOString().split("T")[0] ?? "");

const dateFormatted = computed(() => {
	const [year, month, day] = selectedDate.value.split("-");
	return `${day}.${month}.${year}`;
});

const isToday = computed(() => {
	const todayStr = today.toISOString().split("T")[0] ?? "";
	return selectedDate.value === todayStr;
});

const priorityOptions = [
	{ value: "low", label: "Low" },
	{ value: "medium", label: "Medium" },
	{ value: "high", label: "High" },
];

const categoryOptions = computed(() =>
	categoriesStore.categories.map((c) => ({ value: c.id, label: c.name })),
);

const hasTasks = computed(() => !!dailyStore.dailyLog?.dailyTasks.length);

const filteredTasks = computed(() => {
	let result = dailyStore.dailyLog?.dailyTasks ?? [];

	if (filterCategory.value.length) {
		result = result.filter((t) =>
			t.task.categoryId
				? filterCategory.value.includes(t.task.categoryId)
				: false,
		);
	}

	if (filterPriority.value.length) {
		result = result.filter((t) =>
			filterPriority.value.includes(t.task.priority),
		);
	}

	if (progressMin.value > 0) {
		result = result.filter((t) => {
			if (!t.task.subtasks.length) return false;
			const done = t.task.subtasks.filter((s) => s.isDone).length;
			const percent = Math.round((done / t.task.subtasks.length) * 100);
			return percent >= progressMin.value;
		});
	}

	return result;
});

const totalTasks = computed(() => dailyStore.dailyLog?.dailyTasks.length ?? 0);
const doneTasks = computed(
	() => dailyStore.dailyLog?.dailyTasks.filter((t) => t.isDone).length ?? 0,
);
const percentage = computed(() =>
	totalTasks.value > 0
		? Math.round((doneTasks.value / totalTasks.value) * 100)
		: 0,
);

const summaryText = computed(() => {
	if (percentage.value === 0) return "Let's get started!";
	if (percentage.value < 50) return "Keep going!";
	if (percentage.value < 100) return "Almost there!";
	return "Great!";
});

async function loadToday() {
	loading.value = true;
	try {
		await dailyStore.fetchByDate(selectedDate.value);
	} finally {
		loading.value = false;
	}
}

async function onDateChange() {
	showDatePicker.value = false;
	await loadToday();
}

async function onGenerated() {
	await loadToday();
}

onMounted(async () => {
	await Promise.all([loadToday(), categoriesStore.fetchCategories()]);
});
</script>

<template>
  <AppLayout>
    <div class="px-4 md:px-8 py-6">
      <!-- Header -->
      <div class="flex items-center gap-3 mb-4 flex-wrap">
        <h1 class="text-2xl font-bold" style="color: #3d5a47">
          All your tasks for {{ dateFormatted }}
        </h1>

        <!-- Date picker toggle -->
        <div class="relative">
          <button
            class="flex items-center gap-1 px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all hover:brightness-95"
            :style="{
              backgroundColor: isToday ? '#c8ddd0' : '#e8c445',
              color: '#3d5a47',
            }"
            @click="showDatePicker = !showDatePicker"
          >
            {{ isToday ? "Today" : "Change date" }}
          </button>

          <!-- Date input dropdown -->
          <div
            v-if="showDatePicker"
            class="absolute left-0 top-10 z-50 rounded-2xl shadow-lg p-4"
            style="
              background-color: #ffffff;
              border: 1px solid #c8ddd0;
              min-width: 220px;
            "
          >
            <label
              class="text-xs font-medium mb-2 block"
              style="color: #6a9a7e"
            >
              Select date
            </label>
            <input
              v-model="selectedDate"
              type="date"
              class="w-full px-3 py-2 rounded-xl text-sm outline-none cursor-pointer"
              style="border: 1.5px solid #c8ddd0; color: #3d5a47"
              @change="onDateChange"
            />
            <button
              class="mt-3 w-full py-2 rounded-full text-sm font-semibold cursor-pointer hover:brightness-95 transition-all"
              style="background-color: #c8ddd0; color: #3d5a47"
              @click="
                () => {
                  selectedDate = today.toISOString().split('T')[0] ?? '';
                  onDateChange();
                }
              "
            >
              Back to today
            </button>
          </div>
        </div>
      </div>

      <!-- Loading -->
      <LoadingSpinner v-if="loading" />

      <template v-else>
        <!-- Рандомайзер — якщо задач немає -->
        <div v-if="!hasTasks">
          <RandomizerForm :date="selectedDate" @generated="onGenerated" />
        </div>

        <!-- Список задач -->
        <div v-else>
          <!-- Filters -->
          <div class="flex items-center gap-2 mb-4">
            <div class="hidden md:flex flex-wrap gap-2 flex-1">
              <FilterDropdown
                v-model="filterCategory"
                filter-id="today-category"
                label="Category"
                :options="categoryOptions"
              />
              <ProgressFilter
                v-model="progressMin"
                filter-id="today-progress"
              />
              <DeadlineFilter v-model="sortBy" filter-id="today-deadline" />
              <FilterDropdown
                v-model="filterPriority"
                filter-id="today-priority"
                label="Priority"
                :options="priorityOptions"
              />
            </div>

            <!-- Мобільна кнопка фільтрів -->
            <button
              class="flex md:hidden items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold cursor-pointer transition-all hover:brightness-95"
              style="background-color: #e8c445; color: #3d5a47"
              @click="filtersDrawerOpen = true"
            >
              <span>⚙</span>
              Filters
            </button>
          </div>

          <!-- Task list -->
          <div class="flex flex-col">
            <DailyTaskRow
              v-for="dailyTask in filteredTasks"
              :key="dailyTask.id"
              :daily-task="dailyTask"
            />
          </div>

          <!-- Summary -->
          <div class="flex flex-col items-center gap-2 py-10">
            <p class="text-2xl font-bold" style="color: #3d5a47">
              {{ summaryText }}
            </p>
            <p class="text-xl font-semibold" style="color: #4a5a52">
              {{ doneTasks }} / {{ totalTasks }} tasks are completed
            </p>
            <p class="text-3xl font-bold mt-2" style="color: #6a9a7e">
              {{ percentage }}%
            </p>
          </div>
        </div>
      </template>
    </div>

    <!-- Filters drawer -->
    <AppDrawer
      :open="filtersDrawerOpen"
      title="Filters"
      @close="filtersDrawerOpen = false"
    >
      <div class="flex flex-col gap-3">
        <FilterDropdown
          v-model="filterCategory"
          filter-id="today-category-mobile"
          label="Category"
          :options="categoryOptions"
        />
        <ProgressFilter
          v-model="progressMin"
          filter-id="today-progress-mobile"
        />
        <FilterDropdown
          v-model="filterPriority"
          filter-id="today-priority-mobile"
          label="Priority"
          :options="priorityOptions"
        />
      </div>
    </AppDrawer>
  </AppLayout>
</template>

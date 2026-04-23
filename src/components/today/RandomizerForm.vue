<script setup lang="ts">
import { computed, ref } from "vue";
import { useCategoriesStore } from "../../stores/categories";
import { useDailyStore } from "../../stores/daily";
import { useTaskStore } from "../../stores/tasks";
import FilterDropdown from "../task/FilterDropdown.vue";

const props = defineProps<{
	date: string;
}>();

const emit = defineEmits<{
	generated: [];
}>();

const tasksStore = useTaskStore();
const dailyStore = useDailyStore();
const categoriesStore = useCategoriesStore();

const amount = ref<number | null>(null);
const allowRepeat = ref(false);
const filterCategory = ref<string[]>([]);
const filterPriority = ref<string[]>([]);
const loading = ref(false);
const error = ref("");

const priorityOptions = [
	{ value: "low", label: "Low" },
	{ value: "medium", label: "Medium" },
	{ value: "high", label: "High" },
];

const categoryOptions = computed(() =>
	categoriesStore.categories.map((c) => ({ value: c.id, label: c.name })),
);

async function generate() {
	if (!amount.value || amount.value < 1) {
		error.value = "Please enter a valid amount";
		return;
	}

	loading.value = true;
	error.value = "";

	try {
		// Отримуємо всі активні задачі з фільтрами
		const params: Record<string, string> = {};
		if (filterCategory.value.length)
			params.categoryId = filterCategory.value.join(",");
		if (filterPriority.value.length)
			params.priority = filterPriority.value.join(",");

		await tasksStore.fetchTasks(params);
		let pool = [...tasksStore.tasks];

		// Якщо не дозволяємо повтори — прибираємо вже додані задачі
		if (!allowRepeat.value && dailyStore.dailyLog) {
			const existingIds = dailyStore.dailyLog.dailyTasks.map((t) => t.taskId);
			pool = pool.filter((t) => !existingIds.includes(t.id));
		}

		if (!pool.length) {
			error.value = "No tasks available for selected filters";
			return;
		}

		// Перемішуємо і беремо потрібну кількість
		const shuffled = pool.sort(() => Math.random() - 0.5);
		const selected = shuffled.slice(0, amount.value);

		// Створюємо DailyLog якщо немає
		if (!dailyStore.dailyLog) {
			await dailyStore.createLog(props.date, amount.value);
		}

		// Додаємо задачі в день
		for (const task of selected) {
			await dailyStore.addTask(task.id);
		}

		emit("generated");
	} catch (e) {
		error.value = e instanceof Error ? e.message : "Error generating tasks";
	} finally {
		loading.value = false;
	}
}
</script>

<template>
  <div class="flex flex-col items-center gap-6 py-8">
    <!-- Filters -->
    <div class="flex flex-wrap gap-2 justify-center">
      <FilterDropdown
        v-model="filterCategory"
        filter-id="rand-category"
        label="Category"
        :options="categoryOptions"
      />
      <FilterDropdown
        v-model="filterPriority"
        filter-id="rand-priority"
        label="Priority"
        :options="priorityOptions"
      />
    </div>

    <!-- Amount input -->
    <input
      v-model.number="amount"
      type="number"
      placeholder="Amount"
      min="1"
      class="px-6 py-2.5 rounded-full text-sm outline-none text-center"
      style="border: 1.5px solid #c8ddd0; color: #3d5a47; width: 160px"
    />

    <!-- Repeat checkbox -->
    <label
      class="flex items-center gap-3 cursor-pointer text-sm"
      style="color: #4a5a52"
    >
      Repeat the tasks
      <button
        class="w-5 h-5 rounded grid place-items-center transition-all cursor-pointer"
        :style="{
          backgroundColor: allowRepeat ? '#6a9a7e' : 'transparent',
          border: allowRepeat ? 'none' : '1.5px solid #9ca3af',
        }"
        @click="allowRepeat = !allowRepeat"
      >
        <svg
          v-if="allowRepeat"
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
    </label>

    <!-- Error -->
    <p v-if="error" class="text-sm" style="color: #dc2626">{{ error }}</p>

    <!-- Generate button -->
    <button
      class="px-8 py-2.5 rounded-full text-sm font-semibold cursor-pointer transition-all hover:brightness-95 disabled:opacity-50"
      style="background-color: #3d5a47; color: white"
      :disabled="loading"
      @click="generate"
    >
      {{ loading ? "Generating..." : "Generate" }}
    </button>

    <!-- Loading spinner -->
    <div v-if="loading" class="flex flex-col items-center gap-2">
      <div
        class="w-12 h-12 animate-spin"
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
      <p class="text-sm font-semibold" style="color: #4a5a52">Loading...</p>
    </div>
  </div>
</template>

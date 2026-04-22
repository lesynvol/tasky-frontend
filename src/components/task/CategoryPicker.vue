<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useCategoriesStore } from "../../stores/categories";

const props = defineProps<{
	modelValue: string[];
}>();

const emit = defineEmits<{
	"update:modelValue": [value: string[]];
}>();

const categoriesStore = useCategoriesStore();
const newCategoryName = ref("");
const creating = ref(false);
const error = ref("");

onMounted(() => {
	if (!categoriesStore.categories.length) {
		categoriesStore.fetchCategories();
	}
});

function toggle(id: string) {
	const current = [...props.modelValue];
	const index = current.indexOf(id);
	if (index === -1) {
		current.push(id);
	} else {
		current.splice(index, 1);
	}
	emit("update:modelValue", current);
}

function isSelected(id: string) {
	return props.modelValue.includes(id);
}

async function createCategory() {
	if (!newCategoryName.value.trim()) return;
	creating.value = true;
	error.value = "";
	try {
		await categoriesStore.createCategory(newCategoryName.value.trim());
		newCategoryName.value = "";
	} catch (_e) {
		error.value = "Error creating category";
	} finally {
		creating.value = false;
	}
}

async function deleteCategory(id: string) {
	try {
		await categoriesStore.deleteCategory(id);
		// Якщо видалена категорія була обрана — прибираємо її з вибраних
		if (props.modelValue.includes(id)) {
			emit(
				"update:modelValue",
				props.modelValue.filter((v) => v !== id),
			);
		}
	} catch (_e) {
		// Якщо категорія використовується — ігноруємо тут,
		// це краще обробляти на окремій сторінці профілю
	}
}
</script>

<template>
  <div class="flex gap-3 items-start">
    <!-- Існуючі категорії -->
    <div class="flex-1 flex flex-wrap gap-2">
      <button
        v-for="cat in categoriesStore.categories"
        :key="cat.id"
        class="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium cursor-pointer transition-all hover:brightness-95"
        :style="{
          backgroundColor: isSelected(cat.id) ? '#6a9a7e' : '#c8ddd0',
          color: isSelected(cat.id) ? '#ffffff' : '#3d5a47',
        }"
        @click="toggle(cat.id)"
      >
        <span style="font-size: 12px">⊞</span>
        {{ cat.name }}
      </button>

      <p
        v-if="!categoriesStore.categories.length"
        class="text-sm"
        style="color: #9ca3af"
      >
        No categories yet
      </p>
    </div>

    <!-- Створення нової категорії -->
    <div
      class="shrink-0 w-36 rounded-2xl p-3 flex flex-col gap-2"
      style="border: 1.5px solid #c8ddd0"
    >
      <!-- Інпут + кнопка додати -->
      <div class="flex items-center gap-1">
        <input
          v-model="newCategoryName"
          type="text"
          placeholder="New..."
          class="flex-1 text-xs outline-none bg-transparent min-w-0"
          style="color: #3d5a47"
          @keydown.enter="createCategory"
        />
        <button
          class="w-6 h-6 rounded-full grid place-items-center cursor-pointer transition-all hover:brightness-95 shrink-0 text-white"
          style="background-color: #6a9a7e"
          :disabled="creating"
          @click="createCategory"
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

      <p v-if="error" class="text-xs" style="color: #dc2626">{{ error }}</p>

      <!-- Список створених категорій з хрестиком -->
      <div class="flex flex-col gap-1 max-h-28 overflow-y-auto">
        <div
          v-for="cat in categoriesStore.categories"
          :key="cat.id"
          class="flex items-center justify-between gap-1 px-2 py-1 rounded-full text-xs"
          style="background-color: #e8f0eb; color: #3d5a47"
        >
          <span class="truncate">{{ cat.name }}</span>
          <button
            class="shrink-0 w-4 h-4 rounded-full grid place-items-center cursor-pointer hover:opacity-70 transition-opacity text-white"
            style="background-color: #9ca3af"
            @click="deleteCategory(cat.id)"
          >
            <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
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
  </div>
</template>

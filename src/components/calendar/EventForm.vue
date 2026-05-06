<script setup lang="ts">
import { ref } from "vue";
import { eventsApi } from "../../api/events";

const emit = defineEmits<{
	close: [];
	saved: [];
}>();

const title = ref("");
const eventDate = ref("");
const eventTime = ref("");
const loading = ref(false);
const error = ref("");

async function save() {
	if (!title.value.trim()) {
		error.value = "Title is required";
		return;
	}
	if (!eventDate.value || !eventTime.value) {
		error.value = "Date and time are required";
		return;
	}

	loading.value = true;
	error.value = "";

	try {
		const eventDateTime = new Date(`${eventDate.value}T${eventTime.value}`);

		await eventsApi.create({
			title: title.value.trim(),
			eventDate: eventDateTime.toISOString(),
			notifyAt: eventDateTime.toISOString(),
		});

		emit("saved");
		emit("close");
	} catch (e) {
		error.value = e instanceof Error ? e.message : "Error saving event";
	} finally {
		loading.value = false;
	}
}
</script>

<template>
  <div class="flex flex-col gap-5">
    <div
      v-if="error"
      class="text-sm rounded-xl p-3"
      style="background-color: #fef2f2; color: #dc2626"
    >
      {{ error }}
    </div>

    <div class="flex flex-col gap-1">
      <label class="text-sm font-medium" style="color: #3d5a47">Title</label>
      <input
        v-model="title"
        type="text"
        placeholder="Event title"
        class="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
        style="border: 1.5px solid #c8ddd0; color: #3d5a47"
        @keydown.enter="save"
      />
    </div>

    <div class="flex flex-col gap-1">
      <label class="text-sm font-medium" style="color: #3d5a47">Date</label>
      <input
        v-model="eventDate"
        type="date"
        class="w-full px-4 py-2 rounded-xl text-sm outline-none cursor-pointer"
        style="border: 1.5px solid #c8ddd0; color: #3d5a47"
      />
    </div>

    <div class="flex flex-col gap-1">
      <label class="text-sm font-medium" style="color: #3d5a47">Time</label>
      <input
        v-model="eventTime"
        type="time"
        class="w-full px-4 py-2 rounded-xl text-sm outline-none cursor-pointer"
        style="border: 1.5px solid #c8ddd0; color: #3d5a47"
      />
    </div>

    <button
      class="w-full py-3 rounded-full font-semibold text-sm cursor-pointer transition-all hover:brightness-95 disabled:opacity-50"
      style="background-color: #6a9a7e; color: white"
      :disabled="loading"
      @click="save"
    >
      {{ loading ? "Saving..." : "Save Event" }}
    </button>
  </div>
</template>

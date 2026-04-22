<script setup lang="ts">
import { useRoute, useRouter } from "vue-router";
import AppLayout from "../components/layout/AppLayout.vue";
import TaskForm from "../components/task/TaskForm.vue";
import AppDrawer from "../components/ui/AppDrawer.vue";

const route = useRoute();
const router = useRouter();

const taskId = route.params.id as string;

function onSaved() {
	router.push({ name: "tasks" });
}

function onClose() {
	router.push({ name: "tasks" });
}
</script>

<template>
  <AppLayout>
    <AppDrawer
      :open="true"
      :title="taskId === 'new' ? 'New Task' : 'Edit Task'"
      @close="onClose"
    >
      <TaskForm
        :task-id="taskId === 'new' ? undefined : taskId"
        @close="onClose"
        @saved="onSaved"
      />
    </AppDrawer>
  </AppLayout>
</template>
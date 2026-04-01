import { ref } from "vue";

// Винесено ЗА межі функції — один стан для всіх
const activeFilter = ref<string | null>(null);

export function useActiveFilter() {
	function open(id: string) {
		activeFilter.value = id;
	}

	function close() {
		activeFilter.value = null;
	}

	function isOpen(id: string) {
		return activeFilter.value === id;
	}

	return { open, close, isOpen };
}

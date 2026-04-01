export interface User {
	id: string;
	email: string;
	name: string;
	avatarUrl?: string;
}

export interface Category {
	id: string;
	name: string;
	userId: string;
}

export interface Subtask {
	id: string;
	title: string;
	isDone: boolean;
	order: number;
	taskId: string;
}

export type TaskStatus = "not_started" | "in_progress" | "frozen" | "done";
export type TaskPriority = "low" | "medium" | "high";
export type TaskSize = "small" | "medium" | "large";

export interface Task {
	id: string;
	title: string;
	status: TaskStatus;
	priority: TaskPriority;
	size: TaskSize;
	deadline?: string;
	createdAt: string;
	updatedAt: string;
	userId: string;
	categoryId?: string;
	category?: Category;
	subtasks: Subtask[];
}

export interface DailyTask {
	id: string;
	isDone: boolean;
	dailyLogId: string;
	taskId: string;
	task: Task;
}

export interface DailyLog {
	id: string;
	date: string;
	dailyGoal: number;
	userId: string;
	dailyTasks: DailyTask[];
}

export interface CalendarDay {
	date: string;
	dailyGoal: number;
	totalTasks: number;
	doneTasks: number;
	percentage: number;
	color: "red" | "yellow" | "orange" | "green" | "gray" | "empty";
}

export interface Event {
	id: string;
	title: string;
	eventDate: string;
	notifyAt: string;
	userId: string;
}

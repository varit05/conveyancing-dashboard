import type { Task, TaskCategory } from "../models/task";

export function getTasksByCategory(tasks: Task[]): Map<TaskCategory, Task[]> {
  const grouped = new Map<TaskCategory, Task[]>();
  for (const task of tasks) {
    const existing = grouped.get(task.category) || [];
    existing.push(task);
    grouped.set(task.category, existing);
  }
  return grouped;
}

export function calculateProgress(tasks: Task[]): {
  total: number;
  completed: number;
  inProgress: number;
  blocked: number;
  percentage: number;
} {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "completed").length;
  const inProgress = tasks.filter(
    (t) => t.status === "in_progress" || t.status === "in_review",
  ).length;
  const blocked = tasks.filter((t) => t.status === "blocked").length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return { total, completed, inProgress, blocked, percentage };
}

export function getCategoryLabel(category: TaskCategory): string {
  const labels: Record<TaskCategory, string> = {
    compliance: "Compliance & ID",
    finance: "Finance & Mortgage",
    searches: "Property Searches",
    legal_review: "Legal Review",
    enquiries: "Enquiries",
    exchange_prep: "Exchange Preparation",
    exchange: "Exchange",
    completion: "Completion",
    post_completion: "Post Completion",
  };
  return labels[category] || category;
}

export function getCategoryOrder(category: TaskCategory): number {
  const order: Record<TaskCategory, number> = {
    compliance: 0,
    finance: 1,
    searches: 2,
    legal_review: 3,
    enquiries: 4,
    exchange_prep: 5,
    exchange: 6,
    completion: 7,
    post_completion: 8,
  };
  return order[category] ?? 99;
}

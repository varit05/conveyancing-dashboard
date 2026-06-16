import type { Task } from "../models/task";
import tasksJson from "../../data-files/tasks.json";

export function loadTasks(caseId: string): Task[] {
  const tasks = tasksJson.tasks as Task[];
  return tasks.filter((t) => t.case_id === caseId);
}
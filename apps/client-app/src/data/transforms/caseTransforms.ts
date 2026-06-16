import type { CaseData, CaseSummary } from "../models/case";
import type { Task } from "../models/task";
import { calculateProgress } from "./taskTransforms";

export function buildCaseSummary(
  data: CaseData,
  tasks: Task[],
): CaseSummary {
  const progress = calculateProgress(tasks);
  const addr = data.property.address;

  return {
    id: data.case.id,
    reference: data.case.reference,
    type: data.case.type,
    status: data.case.status,
    propertyAddress: `${addr.line_1}, ${addr.city}, ${addr.postcode}`,
    price: data.property.price,
    createdDate: data.case.created_at,
    targetCompletionDate: data.case.target_completion_date,
    currentStage: data.case.current_stage,
    overallProgress: progress.percentage,
    tasksCompleted: progress.completed,
    tasksTotal: progress.total,
  };
}
import { memo, useMemo, useCallback } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  type Node,
  type Edge,
  type NodeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { Task } from "../../../../data/models";

interface TaskDependencyGraphProps {
  tasks: Task[];
}

const statusNodeColors: Record<string, { bg: string; border: string; text: string }> = {
  completed: { bg: "#f0fdf4", border: "#22c55e", text: "#166534" },
  in_progress: { bg: "#eff6ff", border: "#3b82f6", text: "#1e40af" },
  in_review: { bg: "#faf5ff", border: "#a855f7", text: "#6b21a8" },
  blocked: { bg: "#fef2f2", border: "#ef4444", text: "#991b1b" },
  not_started: { bg: "#f8fafc", border: "#cbd5e1", text: "#64748b" },
};

const statusLabels: Record<string, string> = {
  completed: "✅",
  in_progress: "🔵",
  in_review: "🟣",
  blocked: "🔴",
  not_started: "⚪",
};

const TaskNode = memo(function TaskNode({ data }: { data: { task: Task } }) {
  const { task } = data;
  const colors = statusNodeColors[task.status] || statusNodeColors.not_started;
  const icon = statusLabels[task.status] || "⚪";

  return (
    <div
      className="px-3 py-2 rounded-lg border-2 shadow-sm min-w-[180px] max-w-[220px]"
      style={{
        backgroundColor: colors.bg,
        borderColor: colors.border,
        color: colors.text,
      }}
    >
      <div className="flex items-center gap-1.5 mb-1">
        <span className="text-sm">{icon}</span>
        <span className="text-xs font-semibold truncate">{task.title}</span>
      </div>
      <div className="text-[10px] opacity-70">
        {task.category.replace("_", " ")}
      </div>
      {task.blocked_reason && (
        <div className="text-[10px] mt-1 text-red-600 italic">
          {task.blocked_reason.substring(0, 60)}...
        </div>
      )}
    </div>
  );
});

const nodeTypes: NodeTypes = {
  taskNode: TaskNode,
};

export const TaskDependencyGraph = memo(function TaskDependencyGraph({ tasks }: TaskDependencyGraphProps) {
  const { nodes, edges } = useMemo(() => {
    // Layout: group by category, then by status
    const categoryOrder = [
      "compliance",
      "finance",
      "searches",
      "legal_review",
      "enquiries",
      "exchange_prep",
      "exchange",
      "completion",
      "post_completion",
    ];

    const taskMap = new Map(tasks.map((t) => [t.id, t]));
    const nodes: Node[] = [];
    const edges: Edge[] = [];

    // Group tasks by category
    const byCategory = new Map<string, Task[]>();
    for (const task of tasks) {
      const existing = byCategory.get(task.category) || [];
      existing.push(task);
      byCategory.set(task.category, existing);
    }

    // Position nodes in a grid layout
    let x = 0;
    let y = 0;
    const nodePositions = new Map<string, { x: number; y: number }>();

    for (const category of categoryOrder) {
      const catTasks = byCategory.get(category);
      if (!catTasks) continue;

      for (let i = 0; i < catTasks.length; i++) {
        const task = catTasks[i];
        nodePositions.set(task.id, { x, y: y + i * 100 });
      }
      x += 260;
      if (catTasks.length > 3) {
        y += (catTasks.length - 3) * 100;
      }
    }

    // Create nodes
    for (const task of tasks) {
      const pos = nodePositions.get(task.id) || { x: 0, y: 0 };
      nodes.push({
        id: task.id,
        type: "taskNode",
        position: pos,
        data: { task },
      });
    }

    // Create edges from dependencies
    for (const task of tasks) {
      for (const depId of task.dependencies) {
        if (taskMap.has(depId)) {
          edges.push({
            id: `${depId}-${task.id}`,
            source: depId,
            target: task.id,
            animated: task.status === "blocked",
            style: {
              stroke: task.status === "blocked" ? "#dc2626" : "#94a3b8",
              strokeWidth: 2,
            },
          });
        }
      }
    }

    return { nodes, edges };
  }, [tasks]);

  const onInit = useCallback(() => {
    // React flow init
  }, []);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Task Dependency Graph
      </h2>
      <div className="flex flex-wrap gap-2 mb-4">
        <span className="inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-md bg-green-50 text-green-700 border border-green-200">
          <span className="w-2 h-2 rounded-full bg-green-500" />
          Completed
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
          <span className="w-2 h-2 rounded-full bg-blue-500" />
          In Progress
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-md bg-purple-50 text-purple-700 border border-purple-200">
          <span className="w-2 h-2 rounded-full bg-purple-500" />
          In Review
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-md bg-red-50 text-red-700 border border-red-200">
          <span className="w-2 h-2 rounded-full bg-red-500" />
          Blocked
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-md bg-gray-50 text-gray-600 border border-gray-200">
          <span className="w-2 h-2 rounded-full bg-gray-400" />
          Not Started
        </span>
      </div>
      <div style={{ height: "500px", width: "100%" }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onInit={onInit}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.3}
          maxZoom={1.5}
        >
          <Background />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
});

import { memo } from "react";
import {
  getEventIcon,
  getEventColor,
} from "../../../../data/transforms";
import { formatDateTime } from "../../../../utils/format";
import type { CaseEvent } from "../../../../data/models";

interface EventTimelineProps {
  events: CaseEvent[];
  milestones: Array<{
    id: string;
    label: string;
    timestamp: string;
    description: string;
  }>;
}

export const EventTimeline = memo(function EventTimeline({
  events,
  milestones,
}: Readonly<EventTimelineProps>) {
  // Merge milestones into the event stream as special markers
  const allItems: Array<{
    type: "event" | "milestone";
    timestamp: string;
    data: CaseEvent | { id: string; label: string; description: string };
  }> = [];

  for (const event of events) {
    allItems.push({ type: "event", timestamp: event.timestamp, data: event });
  }

  for (const ms of milestones) {
    allItems.push({ type: "milestone", timestamp: ms.timestamp, data: ms });
  }

  allItems.sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
  );

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-5 bg-gradient-to-b from-blue-500 to-indigo-500 rounded-full inline-block" />
        Case Timeline
      </h2>

      <div className="relative">
        {/* Gradient vertical line */}
        <div className="absolute left-[19px] top-2 bottom-0 w-0.5 bg-gradient-to-b from-blue-400 via-indigo-400 to-purple-400" />

        <div className="space-y-4">
          {allItems.map((item, idx) => {
            if (item.type === "milestone") {
              const ms = item.data as {
                id: string;
                label: string;
                description: string;
              };
              return (
                <div
                  key={`ms-${ms.id}-${idx}`}
                  className="flex gap-3 relative group"
                >
                  <div className="relative z-10 w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 border-2 border-purple-300 flex items-center justify-center flex-shrink-0 shadow-sm shadow-purple-300/50">
                    <span className="text-sm">🏁</span>
                  </div>
                  <div className="flex-1 bg-gradient-to-br from-purple-50 to-white rounded-lg border border-purple-200 p-3 transition-all duration-200 group-hover:shadow-md group-hover:border-purple-300">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-purple-800">
                        Milestone: {ms.label}
                      </span>
                      <span className="text-xs text-purple-500">
                        {formatDateTime(item.timestamp)}
                      </span>
                    </div>
                    <p className="text-sm text-purple-700 mt-1">
                      {ms.description}
                    </p>
                  </div>
                </div>
              );
            }

            const event = item.data as CaseEvent;
            const icon = getEventIcon(event.type);
            const colorClass = getEventColor(event.type);

            return (
              <div key={event.id} className="flex gap-3 relative group">
                <div
                  className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-110 ${colorClass}`}
                >
                  <span className="text-sm">{icon}</span>
                </div>
                <div className="flex-1 bg-white rounded-lg border border-gray-100 p-3 transition-all duration-200 group-hover:shadow-md group-hover:border-gray-200 group-hover:-translate-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-800">
                      {event.description}
                    </span>
                    <span className="text-xs text-gray-400 ml-2 flex-shrink-0">
                      {formatDateTime(item.timestamp)}
                    </span>
                  </div>
                  {event.actor &&
                    event.actor !== "system" &&
                    event.actor !== "ai_assistant" && (
                      <span className="text-xs text-gray-500 mt-1 inline-block">
                        By {event.actor}
                      </span>
                    )}
                  {event.actor === "ai_assistant" && (
                    <span className="text-xs text-violet-500 mt-1 inline-block">
                      🤖 AI Assistant
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
});

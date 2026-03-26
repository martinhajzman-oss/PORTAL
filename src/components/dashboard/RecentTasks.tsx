import Link from "next/link";
import { formatDateShort, getInitials, cn } from "@/lib/utils";
import type { Task } from "@/types";

interface Props {
  tasks: Task[];
}

const PRIORITY_COLORS: Record<string, string> = {
  LOW: "bg-gray-100 text-gray-600",
  MEDIUM: "bg-blue-50 text-blue-700",
  HIGH: "bg-orange-50 text-orange-700",
  URGENT: "bg-red-50 text-red-700",
};

const PRIORITY_LABELS: Record<string, string> = {
  LOW: "Nízká",
  MEDIUM: "Střední",
  HIGH: "Vysoká",
  URGENT: "Urgentní",
};

const STATUS_COLORS: Record<string, string> = {
  TODO: "bg-gray-100 text-gray-700",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  REVIEW: "bg-purple-100 text-purple-700",
};

const STATUS_LABELS: Record<string, string> = {
  TODO: "Nové",
  IN_PROGRESS: "V řešení",
  REVIEW: "K revizi",
};

export default function RecentTasks({ tasks }: Props) {
  return (
    <div className="card p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900">Moje úkoly</h3>
        <Link href="/ukoly" className="text-sm text-brand-600 hover:text-brand-700 font-medium">
          Zobrazit vše →
        </Link>
      </div>

      {tasks.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 py-8">
          <svg className="w-10 h-10 mb-2 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p className="text-sm">Žádné aktivní úkoly</p>
        </div>
      ) : (
        <div className="space-y-3 flex-1">
          {tasks.map((task) => (
            <Link
              key={task.id}
              href={`/ukoly/${task.id}`}
              className="block p-3 rounded-lg border border-gray-100 hover:border-brand-200 hover:bg-brand-50/30 transition-colors"
            >
              <div className="flex items-start gap-2">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 line-clamp-1">{task.title}</div>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span className={cn("badge text-xs", STATUS_COLORS[task.status])}>
                      {STATUS_LABELS[task.status]}
                    </span>
                    <span className={cn("badge text-xs", PRIORITY_COLORS[task.priority])}>
                      {PRIORITY_LABELS[task.priority]}
                    </span>
                  </div>
                </div>
                {task.assignee && (
                  <div
                    className="w-7 h-7 rounded-full bg-brand-100 text-brand-700 text-xs font-semibold flex items-center justify-center flex-shrink-0"
                    title={task.assignee.name}
                  >
                    {getInitials(task.assignee.name)}
                  </div>
                )}
              </div>
              {task.dueDate && (
                <div className="text-xs text-gray-400 mt-1.5">
                  Termín: {formatDateShort(task.dueDate)}
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

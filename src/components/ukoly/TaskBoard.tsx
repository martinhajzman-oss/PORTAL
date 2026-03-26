"use client";

import { useState } from "react";
import Link from "next/link";
import { formatDateShort, getInitials, cn } from "@/lib/utils";
import type { Task } from "@/types";

interface Props {
  tasks: Task[];
  projects: { id: string; name: string; color: string }[];
  users: { id: string; name: string; avatar?: string | null }[];
  currentUserId: string;
}

type ViewMode = "kanban" | "list";
type FilterMode = "all" | "mine";

const STATUS_CONFIG = {
  TODO: { label: "Nové", color: "bg-gray-100 text-gray-700", header: "bg-gray-50 border-gray-200" },
  IN_PROGRESS: { label: "V řešení", color: "bg-blue-100 text-blue-700", header: "bg-blue-50 border-blue-200" },
  REVIEW: { label: "K revizi", color: "bg-purple-100 text-purple-700", header: "bg-purple-50 border-purple-200" },
  DONE: { label: "Hotovo", color: "bg-green-100 text-green-700", header: "bg-green-50 border-green-200" },
};

const PRIORITY_CONFIG = {
  LOW: { label: "Nízká", dot: "bg-gray-400" },
  MEDIUM: { label: "Střední", dot: "bg-blue-500" },
  HIGH: { label: "Vysoká", dot: "bg-orange-500" },
  URGENT: { label: "Urgentní", dot: "bg-red-500" },
};

function TaskCard({ task }: { task: Task }) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "DONE";

  return (
    <Link
      href={`/ukoly/${task.id}`}
      className="block bg-white rounded-lg border border-gray-200 p-3.5 hover:border-brand-300 hover:shadow-sm transition-all group"
    >
      {/* Projekt */}
      {task.project && (
        <div className="flex items-center gap-1.5 mb-2">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: task.project.color }} />
          <span className="text-xs text-gray-500 truncate">{task.project.name}</span>
        </div>
      )}

      {/* Název */}
      <p className="text-sm font-medium text-gray-900 group-hover:text-brand-700 line-clamp-2 leading-snug">
        {task.title}
      </p>

      {/* Tagy */}
      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {task.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="badge bg-gray-100 text-gray-600 text-xs">
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Patička */}
      <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100">
        <div className="flex items-center gap-1">
          <span className={cn("w-2 h-2 rounded-full", PRIORITY_CONFIG[task.priority].dot)} />
          <span className="text-xs text-gray-500">{PRIORITY_CONFIG[task.priority].label}</span>
        </div>
        <div className="flex items-center gap-2">
          {task.dueDate && (
            <span className={cn(
              "text-xs",
              isOverdue ? "text-red-600 font-medium" : "text-gray-400"
            )}>
              {formatDateShort(task.dueDate)}
            </span>
          )}
          {task.assignee && (
            <div
              className="w-6 h-6 rounded-full bg-brand-100 text-brand-700 text-xs font-semibold flex items-center justify-center flex-shrink-0"
              title={task.assignee.name}
            >
              {getInitials(task.assignee.name)}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

export default function TaskBoard({ tasks, currentUserId }: Props) {
  const [view, setView] = useState<ViewMode>("kanban");
  const [filter, setFilter] = useState<FilterMode>("all");

  const filteredTasks = filter === "mine"
    ? tasks.filter((t) => t.assignee?.id === currentUserId || t.creator.id === currentUserId)
    : tasks;

  const columns = Object.entries(STATUS_CONFIG).map(([status, config]) => ({
    status,
    config,
    tasks: filteredTasks.filter((t) => t.status === status),
  }));

  return (
    <div className="space-y-4 h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Přepínač filtrů */}
        <div className="flex rounded-lg border border-gray-200 bg-white overflow-hidden">
          {(["all", "mine"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-4 py-2 text-sm font-medium transition-colors",
                filter === f ? "bg-brand-600 text-white" : "text-gray-600 hover:bg-gray-50"
              )}
            >
              {f === "all" ? "Vše" : "Moje úkoly"}
            </button>
          ))}
        </div>

        {/* Přepínač pohledu */}
        <div className="flex rounded-lg border border-gray-200 bg-white overflow-hidden ml-auto">
          <button
            onClick={() => setView("kanban")}
            className={cn(
              "p-2 transition-colors",
              view === "kanban" ? "bg-brand-600 text-white" : "text-gray-600 hover:bg-gray-50"
            )}
            title="Kanban"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
            </svg>
          </button>
          <button
            onClick={() => setView("list")}
            className={cn(
              "p-2 transition-colors",
              view === "list" ? "bg-brand-600 text-white" : "text-gray-600 hover:bg-gray-50"
            )}
            title="Seznam"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Kanban pohled */}
      {view === "kanban" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
          {columns.map(({ status, config, tasks: colTasks }) => (
            <div key={status} className="bg-gray-100 rounded-xl overflow-hidden">
              <div className={cn("flex items-center gap-2 px-4 py-3 border-b", config.header)}>
                <span className={cn("badge", config.color)}>{config.label}</span>
                <span className="text-xs font-medium text-gray-500 ml-auto">{colTasks.length}</span>
              </div>
              <div className="p-3 space-y-2.5 min-h-[200px]">
                {colTasks.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
                {colTasks.length === 0 && (
                  <div className="text-center text-sm text-gray-400 py-8">
                    Žádné úkoly
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Listový pohled */}
      {view === "list" && (
        <div className="card overflow-hidden">
          <table>
            <thead>
              <tr>
                <th>Úkol</th>
                <th>Status</th>
                <th>Priorita</th>
                <th>Přiřazeno</th>
                <th>Termín</th>
                <th>Projekt</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map((task) => {
                const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "DONE";
                return (
                  <tr key={task.id}>
                    <td>
                      <Link href={`/ukoly/${task.id}`} className="font-medium text-gray-900 hover:text-brand-600">
                        {task.title}
                      </Link>
                    </td>
                    <td>
                      <span className={cn("badge", STATUS_CONFIG[task.status as keyof typeof STATUS_CONFIG]?.color)}>
                        {STATUS_CONFIG[task.status as keyof typeof STATUS_CONFIG]?.label}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <span className={cn("w-2 h-2 rounded-full", PRIORITY_CONFIG[task.priority].dot)} />
                        <span className="text-sm">{PRIORITY_CONFIG[task.priority].label}</span>
                      </div>
                    </td>
                    <td>
                      {task.assignee ? (
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-brand-100 text-brand-700 text-xs font-semibold flex items-center justify-center">
                            {getInitials(task.assignee.name)}
                          </div>
                          <span className="text-sm">{task.assignee.name}</span>
                        </div>
                      ) : <span className="text-gray-400">—</span>}
                    </td>
                    <td>
                      {task.dueDate ? (
                        <span className={cn("text-sm", isOverdue && "text-red-600 font-medium")}>
                          {formatDateShort(task.dueDate)}
                        </span>
                      ) : <span className="text-gray-400">—</span>}
                    </td>
                    <td>
                      {task.project ? (
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: task.project.color }} />
                          <span className="text-sm">{task.project.name}</span>
                        </div>
                      ) : <span className="text-gray-400">—</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

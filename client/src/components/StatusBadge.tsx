import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const styles: Record<string, string> = {
    new: "bg-blue-100 text-blue-700 border-blue-200",
    assigned: "bg-yellow-100 text-yellow-700 border-yellow-200",
    in_progress: "bg-purple-100 text-purple-700 border-purple-200",
    completed: "bg-green-100 text-green-700 border-green-200",
    pending: "bg-gray-100 text-gray-700 border-gray-200",
  };

  const labels: Record<string, string> = {
    new: "New",
    assigned: "Assigned",
    in_progress: "In Progress",
    completed: "Completed",
    pending: "Pending",
  };

  return (
    <span className={cn(
      "px-2.5 py-0.5 text-xs font-semibold rounded-full border",
      styles[status] || "bg-gray-100 text-gray-700 border-gray-200"
    )}>
      {labels[status] || status}
    </span>
  );
}

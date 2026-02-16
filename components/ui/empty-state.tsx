import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <Icon className="h-12 w-12 text-sand mb-4" />
      <h2 className="text-lg font-semibold text-charcoal">{title}</h2>
      <p className="text-sm text-stone mt-1 max-w-[240px]">{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="mt-4 px-5 py-2 rounded-lg bg-moss text-white text-sm font-medium hover:bg-moss/90 transition-colors"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

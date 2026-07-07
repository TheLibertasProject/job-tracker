import { cn, getAvatarTint, getInitials } from "@/lib/utils";

interface CompanyAvatarProps {
  name: string;
  /** Size + shape, e.g. "h-8 w-8 rounded-lg text-xs" */
  className?: string;
}

export function CompanyAvatar({ name, className }: CompanyAvatarProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center font-semibold select-none",
        getAvatarTint(name),
        className
      )}
    >
      {getInitials(name)}
    </div>
  );
}

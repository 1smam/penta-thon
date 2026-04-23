import { cn, getInitial } from "@/lib/utils";

type AvatarProps = {
  name: string;
  avatarUrl?: string | null;
  size?: "sm" | "md" | "lg";
};

export function Avatar({ name, avatarUrl, size = "md" }: AvatarProps) {
  const sizeClasses = {
    sm: "w-6 h-6 text-xs",
    md: "w-8 h-8 text-sm",
    lg: "w-16 h-16 text-2xl",
  };

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        className={cn("rounded-full object-cover", sizeClasses[size])}
      />
    );
  }

  return (
    <div
      className={cn(
        "rounded-full bg-neutral-700 flex items-center justify-center font-medium text-neutral-200 flex-shrink-0",
        sizeClasses[size]
      )}
    >
      {getInitial(name)}
    </div>
  );
}

import { cn, getInitial } from "@/lib/utils";

type AvatarProps = {
  name: string;
  avatarUrl?: string | null;
  size?: "sm" | "md" | "lg";
};

// Generate deterministic gradient from name
// Same name -> same gradient, every time
function generateGradient(name: string): string {
  // Simple hash function for consistent color per name
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash << 5) - hash + name.charCodeAt(i);
    hash = hash & hash; // Convert to 32bit int
  }

  // Color palette (modern, vibrant but not eye-bleeding)
  const palette = [
    ["#f59e0b", "#dc2626"], // amber → red
    ["#8b5cf6", "#ec4899"], // purple → pink
    ["#06b6d4", "#3b82f6"], // cyan → blue
    ["#10b981", "#06b6d4"], // emerald → cyan
    ["#f59e0b", "#84cc16"], // amber → lime
    ["#ec4899", "#f43f5e"], // pink → rose
    ["#6366f1", "#8b5cf6"], // indigo → purple
    ["#14b8a6", "#10b981"], // teal → emerald
    ["#f97316", "#f59e0b"], // orange → amber
    ["#3b82f6", "#6366f1"], // blue → indigo
    ["#a855f7", "#d946ef"], // purple → fuchsia
    ["#ef4444", "#f97316"], // red → orange
  ];

  const idx = Math.abs(hash) % palette.length;
  const [from, to] = palette[idx];

  return `linear-gradient(135deg, ${from} 0%, ${to} 100%)`;
}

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
        "rounded-full flex items-center justify-center font-bold text-white flex-shrink-0",
        sizeClasses[size]
      )}
      style={{
        background: generateGradient(name),
        textShadow: "0 1px 2px rgba(0,0,0,0.2)",
      }}
    >
      {getInitial(name)}
    </div>
  );
}
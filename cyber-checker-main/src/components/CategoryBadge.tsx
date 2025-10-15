import { cn } from "@/lib/utils";

interface CategoryBadgeProps {
  category: string;
  className?: string;
}

export const CategoryBadge = ({ category, className }: CategoryBadgeProps) => {
  const getCategoryStyles = (cat: string) => {
    const normalizedCat = cat.toLowerCase();
    
    if (normalizedCat.includes("police") || normalizedCat.includes("crime")) {
      return "bg-police text-police-foreground";
    }
    if (normalizedCat.includes("health") || normalizedCat.includes("ambulance")) {
      return "bg-health text-health-foreground";
    }
    if (normalizedCat.includes("fire")) {
      return "bg-fire text-fire-foreground";
    }
    if (normalizedCat.includes("disaster")) {
      return "bg-disaster text-disaster-foreground";
    }
    if (normalizedCat.includes("women")) {
      return "bg-women text-women-foreground";
    }
    if (normalizedCat.includes("child")) {
      return "bg-child text-child-foreground";
    }
    if (normalizedCat.includes("national") || normalizedCat.includes("state control")) {
      return "bg-emergency text-emergency-foreground";
    }
    
    return "bg-info text-info-foreground";
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors",
        getCategoryStyles(category),
        className
      )}
    >
      {category}
    </span>
  );
};

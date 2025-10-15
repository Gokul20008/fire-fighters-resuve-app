import { Phone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { CategoryBadge } from "./CategoryBadge";
import { EmergencyNumber } from "@/data/emergencyData";

interface EmergencyCardProps {
  emergency: EmergencyNumber;
}

export const EmergencyCard = ({ emergency }: EmergencyCardProps) => {
  const isCritical = ["National", "Police", "Fire", "Health", "State Control"].includes(emergency.Category);

  return (
    <Card className={cn(
      "transition-all duration-300 hover:shadow-lg",
      isCritical && "border-l-4 border-l-emergency"
    )}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 space-y-2">
            <h3 className="font-semibold text-foreground text-base">
              {emergency.Service}
            </h3>
            <CategoryBadge category={emergency.Category} />
          </div>
          <a
            href={`tel:${emergency.Phone}`}
            className={cn(
              "flex items-center gap-2 rounded-lg px-4 py-2 font-semibold transition-all hover:scale-105",
              isCritical 
                ? "bg-emergency text-emergency-foreground hover:bg-emergency/90" 
                : "bg-primary text-primary-foreground hover:bg-primary/90"
            )}
            aria-label={`Call ${emergency.Service}`}
          >
            <Phone className="h-4 w-4" />
            <span className="text-sm">{emergency.Phone}</span>
          </a>
        </div>
        {emergency.Notes && (
          <p className="mt-2 text-sm text-muted-foreground">{emergency.Notes}</p>
        )}
      </CardContent>
    </Card>
  );
};

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}

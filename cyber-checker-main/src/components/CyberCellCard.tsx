import { Mail, Phone, User, Shield } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CyberCellOfficer } from "@/data/emergencyData";
import { Separator } from "@/components/ui/separator";

interface CyberCellCardProps {
  officer: CyberCellOfficer;
}

export const CyberCellCard = ({ officer }: CyberCellCardProps) => {
  return (
    <Card className="transition-all duration-300 hover:shadow-lg">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Shield className="h-5 w-5 text-primary" />
          {officer.State}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-start gap-2">
            <User className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground">{officer.OfficerName}</p>
              <p className="text-xs text-muted-foreground">{officer.Rank}</p>
            </div>
          </div>
          <a
            href={`tel:${officer.ADGContact}`}
            className="flex items-center gap-2 text-sm text-primary hover:underline"
          >
            <Phone className="h-4 w-4 flex-shrink-0" />
            <span className="truncate">{officer.ADGContact}</span>
          </a>
          <a
            href={`mailto:${officer.Email}`}
            className="flex items-center gap-2 text-sm text-primary hover:underline"
          >
            <Mail className="h-4 w-4 flex-shrink-0" />
            <span className="truncate">{officer.Email}</span>
          </a>
        </div>

        {officer.ADGOfficerName && (
          <>
            <Separator />
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase">ADG Officer</p>
              <div className="flex items-start gap-2">
                <User className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">{officer.ADGOfficerName}</p>
                  {officer.ADGRank && <p className="text-xs text-muted-foreground">{officer.ADGRank}</p>}
                </div>
              </div>
              {officer.ADGEmail && (
                <a
                  href={`mailto:${officer.ADGEmail}`}
                  className="flex items-center gap-2 text-sm text-primary hover:underline"
                >
                  <Mail className="h-4 w-4 flex-shrink-0" />
                  <span className="truncate">{officer.ADGEmail}</span>
                </a>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

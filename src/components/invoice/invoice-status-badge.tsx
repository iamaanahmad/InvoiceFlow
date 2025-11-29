import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { InvoiceStatus } from "@/lib/types";

type InvoiceStatusBadgeProps = {
  status: InvoiceStatus;
};

export function InvoiceStatusBadge({ status }: InvoiceStatusBadgeProps) {
  const statusConfig = {
    paid: {
      label: "Paid",
      className: "bg-green-500/20 text-green-400 border-green-500/30",
    },
    unpaid: {
      label: "Unpaid",
      className: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    },
    overdue: {
      label: "Overdue",
      className: "bg-red-500/20 text-red-400 border-red-500/30",
    },
    "partially-paid": {
      label: "Partially Paid",
      className: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    },
  };

  const config = statusConfig[status];

  return (
    <Badge
      variant="outline"
      className={cn("capitalize font-medium", config.className)}
    >
      {config.label}
    </Badge>
  );
}

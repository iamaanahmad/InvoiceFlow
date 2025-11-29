import { Zap } from "lucide-react";

export function Logo() {
  return (
    <div className="flex items-center gap-2 group">
      <div className="p-2 bg-primary/20 text-primary rounded-lg group-hover:bg-primary/30 transition-colors">
        <Zap className="h-6 w-6" />
      </div>
      <h1 className="text-xl font-bold text-foreground">InvoiceFlow</h1>
    </div>
  );
}

import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  children?: ReactNode;
};

export function PageHeader({ title, children }: PageHeaderProps) {
  return (
    <header className="flex items-center justify-between mb-6">
      <h2 className="text-3xl font-bold tracking-tight text-foreground">
        {title}
      </h2>
      <div className="flex items-center gap-2">{children}</div>
    </header>
  );
}

import { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  actions?: ReactNode;
}

export const PageHeader = ({ title, description, eyebrow, actions }: PageHeaderProps) => (
  <div className="flex items-start justify-between gap-4 mb-8 no-print">
    <div className="min-w-0">
      {eyebrow && (
        <div className="text-[10px] uppercase tracking-[0.2em] text-primary font-mono mb-2">
          {eyebrow}
        </div>
      )}
      <h1 className="text-3xl md:text-4xl font-display font-semibold tracking-tight text-foreground">
        {title}
      </h1>
      {description && (
        <p className="text-sm text-muted-foreground mt-2 max-w-2xl leading-relaxed">
          {description}
        </p>
      )}
    </div>
    {actions && <div className="flex gap-2 shrink-0">{actions}</div>}
  </div>
);

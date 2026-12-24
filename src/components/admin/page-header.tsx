import { createContext, useContext, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, House } from "lucide-react";
import type { AdminCrumb } from "@/lib/admin-breadcrumbs";

export const AdminBreadcrumbContext = createContext<AdminCrumb[]>([]);

export function Breadcrumb({ title }: { title: string }) {
  const base = useContext(AdminBreadcrumbContext);
  if (!base.length) return null;
  const crumbs = base.at(-1)?.label === title ? base : [...base, { label: title }];
  return <nav aria-label="Breadcrumb" className="mb-4">
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
      {crumbs.map((crumb, index) => <li key={`${index}-${crumb.label}`} className="flex items-center gap-2">
        {index === 0 ? <House className="h-3.5 w-3.5" aria-hidden="true"/> : <ChevronRight className="h-3.5 w-3.5" aria-hidden="true"/>}
        {index === crumbs.length - 1 ? <span aria-current="page" className="font-medium text-foreground">{crumb.label}</span> : crumb.to ? <Link to={crumb.to} className="transition-colors hover:text-primary">{crumb.label}</Link> : <span>{crumb.label}</span>}
      </li>)}
    </ol>
  </nav>;
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return <header className="mb-6">
    <Breadcrumb title={title}/>
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-[28px]">{title}</h1>{description && <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted-foreground">{description}</p>}</div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  </header>;
}
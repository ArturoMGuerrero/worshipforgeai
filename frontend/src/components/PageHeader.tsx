import type { ReactNode } from "react";

type Props = {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
};

export function PageHeader({ eyebrow, title, description, actions }: Props) {
  return (
    <header className="mb-6 flex flex-col items-start gap-6 md:mb-8 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow && <span className="text-[10px] font-bold tracking-[1.35px] text-[#8c8b84]">{eyebrow}</span>}
        <h1 className="my-1.5 font-heading text-[clamp(28px,3vw,39px)] font-bold leading-[1.1] tracking-[-1.4px]">{title}</h1>
        {description && <p className="m-0 text-sm text-[#75746d]">{description}</p>}
      </div>
      {actions && <div className="flex w-full gap-2.5 md:w-auto">{actions}</div>}
    </header>
  );
}

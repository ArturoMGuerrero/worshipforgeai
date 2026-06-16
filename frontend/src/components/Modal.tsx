import { X } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  open: boolean;
  title: string;
  description: string;
  children: ReactNode;
  onClose: () => void;
};

export function Modal({ open, title, description, children, onClose }: Props) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/65 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-modal="true"
        className="my-6 w-full max-w-xl rounded-2xl border border-[#e4e1d9] bg-[#fbfaf7] p-6 shadow-2xl"
        role="dialog"
      >
        <header className="mb-6 flex items-start justify-between gap-6">
          <div>
            <h2 className="font-heading text-2xl font-bold tracking-tight">{title}</h2>
            <p className="mt-1 text-sm text-[#75746d]">{description}</p>
          </div>
          <button className="icon-button shrink-0" type="button" onClick={onClose} aria-label="Cerrar">
            <X size={20} />
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}

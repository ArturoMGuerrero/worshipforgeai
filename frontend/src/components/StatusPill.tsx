type Props = {
  status: "ready" | "draft" | "live";
};

const labels = {
  ready: "Listo",
  draft: "Borrador",
  live: "En vivo",
};

export function StatusPill({ status }: Props) {
  const styles = {
    ready: "bg-[#eef6d2] text-[#5e604c] before:bg-[#7d9a23]",
    draft: "bg-[#f6ebd8] text-[#7a6a4b] before:bg-[#c38c2b]",
    live: "bg-[#e65343] text-white before:bg-white before:shadow-[0_0_0_3px_#ffffff38]",
  };

  return (
    <span className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold before:size-1.5 before:rounded-full before:content-[''] ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

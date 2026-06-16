import { PageHeader } from "../components/PageHeader";

export function PlaceholderPage() {
  return (
    <div className="mx-auto w-[calc(100%-32px)] max-w-[1180px] py-7 md:w-[calc(100%-64px)] md:py-12">
      <PageHeader
        eyebrow="WORSHIPFORGE"
        title="Configuración"
        description="La configuración del espacio de trabajo estará disponible en el siguiente incremento."
      />
    </div>
  );
}

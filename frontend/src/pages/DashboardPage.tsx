import {
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  Megaphone,
  MonitorPlay,
  Music2,
  Plus,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { useWorkspace } from "../state/WorkspaceContext";

export function DashboardPage() {
  const { songs, announcements, services } = useWorkspace();
  const nextService = services[0];

  return (
    <div className="page">
      <PageHeader
        eyebrow="ESPACIO DE TRABAJO"
        title="Prepara tu próxima reunión"
        description="Tu información aparecerá aquí conforme agregues canciones, anuncios y servicios."
        actions={<Link className="button primary" to="/services"><CalendarPlus size={17} /> Nuevo servicio</Link>}
      />

      <section className="grid gap-4 md:grid-cols-3">
        <Link className="panel flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-lg" to="/songs">
          <span className="grid size-11 place-items-center rounded-xl bg-[#e8f1c6] text-[#65752b]"><Music2 size={21} /></span>
          <span><strong className="block font-heading text-2xl">{songs.length}</strong><small className="text-[#85847d]">Canciones</small></span>
          <ArrowRight className="ml-auto text-[#aaa9a2]" size={17} />
        </Link>
        <Link className="panel flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-lg" to="/services">
          <span className="grid size-11 place-items-center rounded-xl bg-[#e2edf5] text-[#526f84]"><CalendarDays size={21} /></span>
          <span><strong className="block font-heading text-2xl">{services.length}</strong><small className="text-[#85847d]">Servicios</small></span>
          <ArrowRight className="ml-auto text-[#aaa9a2]" size={17} />
        </Link>
        <Link className="panel flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-lg" to="/announcements">
          <span className="grid size-11 place-items-center rounded-xl bg-[#ece3f5] text-[#735a8c]"><Megaphone size={21} /></span>
          <span><strong className="block font-heading text-2xl">{announcements.length}</strong><small className="text-[#85847d]">Anuncios</small></span>
          <ArrowRight className="ml-auto text-[#aaa9a2]" size={17} />
        </Link>
      </section>

      {nextService ? (
        <section className="hero-service mt-6">
          <div className="hero-glow" />
          <div className="hero-top">
            <div>
              <span className="section-kicker">PRÓXIMO SERVICIO</span>
              <h2>{nextService.title}</h2>
              <p>{nextService.date} · {nextService.time} · {nextService.location}</p>
            </div>
          </div>
          <div className="hero-bottom">
            <span className="text-xs text-white/45">Líder: {nextService.leader || "Sin asignar"}</span>
            <div className="hero-actions">
              <Link className="button secondary" to="/projection"><MonitorPlay size={17} /> Abrir proyección</Link>
              <Link className="button light" to="/services">Ver planificación <ArrowRight size={17} /></Link>
            </div>
          </div>
        </section>
      ) : (
        <section className="mt-6 grid min-h-80 place-items-center rounded-2xl border border-dashed border-[#d4d1c7] bg-[#faf9f5] p-8 text-center">
          <div className="max-w-md">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#e9f3c5] text-[#66772a]"><Sparkles size={24} /></span>
            <h2 className="mt-5 font-heading text-2xl font-bold">Tu espacio está listo</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#77766f]">Comienza creando un servicio o agregando las canciones que usarás. No hemos cargado contenido de ejemplo.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Link className="button primary" to="/songs"><Plus size={16} /> Agregar canción</Link>
              <Link className="button outline" to="/services"><CalendarPlus size={16} /> Crear servicio</Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

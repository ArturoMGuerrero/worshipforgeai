import { Megaphone, MonitorUp, Plus, Radio } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Modal } from "../components/Modal";
import { PageHeader } from "../components/PageHeader";
import { useWorkspace } from "../state/WorkspaceContext";

export function AnnouncementsPage() {
  const { announcements, addAnnouncement, project } = useWorkspace();
  const [formOpen, setFormOpen] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    addAnnouncement({
      title: String(form.get("title")).trim(),
      body: String(form.get("body")).trim(),
      color: String(form.get("color")) as "violet" | "amber" | "blue",
      status: form.get("scheduled") ? "scheduled" : "draft",
    });
    event.currentTarget.reset();
    setFormOpen(false);
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="COMUNICACIÓN"
        title="Anuncios"
        description="Prepara placas claras para los momentos antes, durante y después del servicio."
        actions={<button className="button primary" type="button" onClick={() => setFormOpen(true)}><Plus size={17} /> Nuevo anuncio</button>}
      />
      <div className="announcement-grid">
        {announcements.map((item) => (
          <article className={`announcement-card ${item.color}`} key={item.title}>
            <div className="announcement-preview">
              <Megaphone size={23} />
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </div>
            <div className="announcement-footer">
              <span>{item.status === "scheduled" ? <><Radio size={14} /> Programado</> : "Borrador"}</span>
              <button
                className="button small outline"
                type="button"
                onClick={() => project({ kind: "announcement", title: item.title, body: item.body, color: item.color })}
              >
                <MonitorUp size={14} /> Proyectar
              </button>
            </div>
          </article>
        ))}
      </div>
      {announcements.length === 0 && (
        <section className="grid min-h-[400px] place-items-center rounded-2xl border border-dashed border-[#d4d1c7] bg-[#faf9f5] p-8 text-center">
          <div className="max-w-sm">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#ece3f5] text-[#735a8c]"><Megaphone size={24} /></span>
            <h2 className="mt-5 font-heading text-xl font-bold">No hay anuncios todavía</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#77766f]">Crea mensajes para mostrarlos como franja inferior o pantalla completa durante la reunión.</p>
            <button className="button primary mt-6" type="button" onClick={() => setFormOpen(true)}><Plus size={16} /> Crear primer anuncio</button>
          </div>
        </section>
      )}

      <Modal
        open={formOpen}
        title="Nuevo anuncio"
        description="Crea una placa que también estará disponible en la cabina de proyección."
        onClose={() => setFormOpen(false)}
      >
        <form className="grid gap-4" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Título</span>
            <input name="title" required placeholder="Ej. Noche de oración" />
          </label>
          <label className="form-field">
            <span>Mensaje</span>
            <textarea name="body" required rows={4} placeholder="Miércoles · 7:30 PM · Auditorio principal" />
          </label>
          <label className="form-field">
            <span>Color de fondo</span>
            <select name="color" defaultValue="violet">
              <option value="violet">Violeta</option>
              <option value="amber">Ámbar</option>
              <option value="blue">Azul</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm text-[#575750]">
            <input name="scheduled" type="checkbox" className="size-4 accent-[#71861f]" />
            Marcar como programado
          </label>
          <div className="mt-2 flex justify-end gap-2">
            <button className="button outline" type="button" onClick={() => setFormOpen(false)}>Cancelar</button>
            <button className="button primary" type="submit">Guardar anuncio</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

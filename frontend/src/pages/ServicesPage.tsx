import { CalendarPlus, Clock3, MapPin, Plus, UserRound } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Modal } from "../components/Modal";
import { PageHeader } from "../components/PageHeader";
import { StatusPill } from "../components/StatusPill";
import { useWorkspace } from "../state/WorkspaceContext";

export function ServicesPage() {
  const { services, addService } = useWorkspace();
  const [formOpen, setFormOpen] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const dateValue = String(form.get("date"));
    addService({
      title: String(form.get("title")).trim(),
      date: dateValue
        ? new Intl.DateTimeFormat("es-MX", { dateStyle: "long" }).format(new Date(`${dateValue}T12:00:00`))
        : "",
      time: String(form.get("time")),
      location: String(form.get("location")).trim(),
      leader: String(form.get("leader")).trim(),
      teamCount: 0,
    });
    event.currentTarget.reset();
    setFormOpen(false);
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow={`${services.length} SERVICIOS`}
        title="Planificación"
        description="Crea reuniones y organiza su contenido."
        actions={<button className="button primary" type="button" onClick={() => setFormOpen(true)}><Plus size={17} /> Nuevo servicio</button>}
      />

      {services.length === 0 ? (
        <section className="grid min-h-[430px] place-items-center rounded-2xl border border-dashed border-[#d4d1c7] bg-[#faf9f5] p-8 text-center">
          <div className="max-w-md">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#e3edf5] text-[#57758c]"><CalendarPlus size={25} /></span>
            <h2 className="mt-5 font-heading text-2xl font-bold">Crea tu primer servicio</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#77766f]">Define la fecha, ubicación y líder. Después podrás agregar canciones, momentos y equipo.</p>
            <button className="button primary mt-6" type="button" onClick={() => setFormOpen(true)}><Plus size={16} /> Nuevo servicio</button>
          </div>
        </section>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {services.map((service) => (
            <article className="panel p-5" key={service.id}>
              <div className="flex items-start justify-between gap-4">
                <div><span className="section-kicker">{service.date.toUpperCase()}</span><h2 className="mt-2 font-heading text-xl font-bold">{service.title}</h2></div>
                <StatusPill status={service.status} />
              </div>
              <div className="mt-5 grid gap-3 text-xs text-[#77766f] sm:grid-cols-3">
                <span className="flex items-center gap-2"><Clock3 size={15} /> {service.time || "Sin hora"}</span>
                <span className="flex items-center gap-2"><MapPin size={15} /> {service.location || "Sin ubicación"}</span>
                <span className="flex items-center gap-2"><UserRound size={15} /> {service.leader || "Sin líder"}</span>
              </div>
              <div className="mt-5 border-t border-[#e8e5dd] pt-4 text-xs text-[#98978f]">{service.items.length} elementos en el orden</div>
            </article>
          ))}
        </div>
      )}

      <Modal open={formOpen} title="Nuevo servicio" description="Agrega la información principal. Podrás completar el orden después." onClose={() => setFormOpen(false)}>
        <form className="grid gap-4" onSubmit={handleSubmit}>
          <label className="form-field"><span>Nombre</span><input name="title" required placeholder="Ej. Reunión dominical" /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="form-field"><span>Fecha</span><input name="date" required type="date" /></label>
            <label className="form-field"><span>Hora</span><input name="time" required type="time" /></label>
          </div>
          <label className="form-field"><span>Ubicación</span><input name="location" placeholder="Auditorio, salón o dirección" /></label>
          <label className="form-field"><span>Líder de alabanza</span><input name="leader" placeholder="Nombre de la persona" /></label>
          <div className="mt-2 flex justify-end gap-2">
            <button className="button outline" type="button" onClick={() => setFormOpen(false)}>Cancelar</button>
            <button className="button primary" type="submit">Crear servicio</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

import { Filter, MoreHorizontal, Music2, Plus, Search } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import { Modal } from "../components/Modal";
import { PageHeader } from "../components/PageHeader";
import { useWorkspace } from "../state/WorkspaceContext";

export function SongsPage() {
  const { songs, addSong, updateSong } = useWorkspace();
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const editingSong = songs.find((song) => song.id === editingId);
  const visibleSongs = useMemo(
    () => songs.filter((song) =>
      `${song.title} ${song.artist} ${song.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase()),
    ),
    [query],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const lyrics = String(form.get("lyrics"))
      .split(/\n\s*\n/)
      .map((slide) => slide.trim().replace(/\n/g, " / "))
      .filter(Boolean);

    if (lyrics.length === 0) return;

    try {
      const payload = {
        title: String(form.get("title")).trim(),
        artist: String(form.get("artist")).trim(),
        key: String(form.get("key")).trim().toUpperCase(),
        bpm: Number(form.get("bpm")),
        duration: String(form.get("duration")).trim() || "0:00",
        tags: String(form.get("tags")).split(",").map((tag) => tag.trim()).filter(Boolean),
        lyrics,
      };
      if (editingId) await updateSong(editingId, payload);
      else await addSong(payload);
      event.currentTarget.reset();
      setFormOpen(false);
      setEditingId(null);
    } catch {
      window.alert("No se pudo guardar la cancion. Verifica que el servidor este activo.");
    }
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow={`${songs.length} CANCIONES`}
        title="Repertorio"
        description="Organiza letras, tonos y recursos musicales del equipo."
        actions={<button className="button primary" type="button" onClick={() => { setEditingId(null); setFormOpen(true); }}><Plus size={17} /> Nueva canción</button>}
      />

      <div className="toolbar">
        <label className="search-box">
          <Search size={18} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por título, artista o tema..."
          />
        </label>
        <button className="button outline" type="button"><Filter size={17} /> Filtros</button>
      </div>

      <section className="panel song-table">
        <div className="table-head">
          <span>CANCIÓN</span><span>TONO</span><span>TEMPO</span><span>ÚLTIMO USO</span><span />
        </div>
        {visibleSongs.map((song) => (
          <div className="song-row" key={song.id}>
            <div className="song-main">
              <div className="cover"><Music2 size={19} /></div>
              <div><strong>{song.title}</strong><span>{song.artist} · {song.duration}</span></div>
            </div>
            <strong className="key-chip">{song.key}</strong>
            <span>{song.bpm} BPM</span>
            <span>{song.lastUsed}</span>
            <button className="icon-button" type="button" title="Editar canción" aria-label={`Editar ${song.title}`} onClick={() => { setEditingId(song.id); setFormOpen(true); }}><MoreHorizontal size={19} /></button>
          </div>
        ))}
        {visibleSongs.length === 0 && (
          <div className="empty-state">
            {query ? (
              <>No encontramos canciones con “{query}”.</>
            ) : (
              <div className="mx-auto max-w-sm">
                <Music2 className="mx-auto mb-4 text-[#8b9d48]" size={30} />
                <strong className="block font-heading text-lg text-[#20201d]">Tu repertorio está vacío</strong>
                <p className="mt-2 text-xs leading-relaxed">Agrega una canción pegando su letra completa. WorshipForge separará las diapositivas por párrafos.</p>
                <button className="button primary mt-5" type="button" onClick={() => { setEditingId(null); setFormOpen(true); }}><Plus size={16} /> Agregar primera canción</button>
              </div>
            )}
          </div>
        )}
      </section>

      <Modal
        open={formOpen}
        title={editingSong ? "Editar canción" : "Nueva canción"}
        description="Edita los datos musicales y separa cada diapositiva con una línea en blanco."
        onClose={() => { setFormOpen(false); setEditingId(null); }}
      >
        <form className="grid gap-4" key={editingSong?.id ?? "new"} onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="form-field">
              <span>Título</span>
              <input name="title" required defaultValue={editingSong?.title} placeholder="Ej. Tu fidelidad" />
            </label>
            <label className="form-field">
              <span>Artista o autor</span>
              <input name="artist" required defaultValue={editingSong?.artist} placeholder="Nombre del artista" />
            </label>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <label className="form-field">
              <span>Tono</span>
              <input name="key" required maxLength={8} defaultValue={editingSong?.key} placeholder="G" />
            </label>
            <label className="form-field">
              <span>BPM</span>
              <input name="bpm" required type="number" min="20" max="300" defaultValue={editingSong?.bpm ?? 72} />
            </label>
            <label className="form-field">
              <span>Duración</span>
              <input name="duration" defaultValue={editingSong?.duration} placeholder="5:20" />
            </label>
          </div>
          <label className="form-field">
            <span>Temas</span>
            <input name="tags" defaultValue={editingSong?.tags.join(", ")} placeholder="Adoración, Gracia, Celebración" />
          </label>
          <label className="form-field">
            <span>Letra</span>
            <textarea
              name="lyrics"
              required
              rows={9}
              defaultValue={editingSong?.lyrics.join("\n\n").replaceAll(" / ", "\n")}
              placeholder={"Primera línea\nSegunda línea\n\nSiguiente diapositiva\nOtra línea"}
            />
            <small>Una línea en blanco crea una nueva diapositiva.</small>
          </label>
          <div className="mt-2 flex justify-end gap-2">
            <button className="button outline" type="button" onClick={() => { setFormOpen(false); setEditingId(null); }}>Cancelar</button>
            <button className="button primary" type="submit">{editingSong ? "Guardar cambios" : "Guardar canción"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

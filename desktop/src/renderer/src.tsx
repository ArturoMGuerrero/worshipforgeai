import { StrictMode, type FormEvent, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

type Theme = "forest" | "midnight" | "warm";
type AnnouncementColor = "violet" | "amber" | "blue";
type Song = { id: string; title: string; artist: string; key: string; bpm: number; slides: string[][] };
type Announcement = { id: string; title: string; body: string; color: AnnouncementColor };
type DisplayInfo = { id: number; label: string; primary?: boolean };
type BaseContent =
  | { kind: "song"; title: string; subtitle: string; lines: string[]; theme: Theme; fontScale: number }
  | { kind: "logo" }
  | { kind: "blank" };
type ProjectionState = { base: BaseContent; announcement?: Announcement };

declare global {
  interface Window {
    worshipforge: {
      listDisplays: () => Promise<DisplayInfo[]>;
      openOutput: (displayId?: number) => void;
      closeOutput: () => void;
      isOutputOpen: () => Promise<boolean>;
      onOutputState: (listener: (isOpen: boolean) => void) => () => void;
      project: (content: ProjectionState) => void;
      onProjection: (listener: (content: ProjectionState) => void) => () => void;
    };
  }
}

const SONGS_KEY = "worshipforge-desktop:songs";
const ANNOUNCEMENTS_KEY = "worshipforge-desktop:announcements";
const PROGRAM_KEY = "worshipforge-desktop:program";
const SERVICE_KEY = "worshipforge-desktop:service-name";
const LOCAL_CHURCH_ID = "00000000-0000-0000-0000-000000000001";
const API_URL = "http://127.0.0.1:8088/api/songs";
const themeLabels: Record<Theme, string> = { forest: "Bosque", midnight: "Noche", warm: "Calido" };

function readStored<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) as T : fallback;
  } catch {
    return fallback;
  }
}

function Output() {
  const [projection, setProjection] = useState<ProjectionState>({ base: { kind: "blank" } });
  const [transitionKey, setTransitionKey] = useState(0);

  useEffect(() => window.worshipforge.onProjection((next) => {
    setProjection(next);
    setTransitionKey((value) => value + 1);
  }), []);

  const base = projection.base;
  const themeClass = base.kind === "song" ? base.theme : base.kind;

  return (
    <main className={`output output-${themeClass}`}>
      {base.kind === "song" && (
        <section className="output-song output-enter" key={transitionKey}>
          <div style={{ fontSize: `clamp(48px, ${base.fontScale * .07}vw, 112px)` }}>
            {base.lines.map((line, index) => <span key={`${line}-${index}`}>{line}</span>)}
          </div>
          <small>{base.title} / {base.subtitle}</small>
        </section>
      )}
      {base.kind === "logo" && (
        <section className="output-logo output-enter" key={transitionKey}>
          <i>W</i><strong>WorshipForge</strong><span>Bienvenidos</span>
        </section>
      )}
      {projection.announcement && (
        <section className={`output-ticker ticker-${projection.announcement.color}`}>
          <i /><div><label>INFORMACION</label><h2>{projection.announcement.title}</h2></div><p>{projection.announcement.body}</p>
        </section>
      )}
    </main>
  );
}

function SongForm({ initialSong, onClose, onSave }: { initialSong?: Song; onClose: () => void; onSave: (song: Song) => Promise<void> }) {
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const slides = String(data.get("lyrics"))
      .split(/\n\s*\n/)
      .map((block) => block.split("\n").map((line) => line.trim()).filter(Boolean))
      .filter((slide) => slide.length);
    if (!slides.length) return;
    await onSave({
      id: initialSong?.id ?? crypto.randomUUID(),
      title: String(data.get("title")).trim(),
      artist: String(data.get("artist")).trim(),
      key: String(data.get("key")).trim().toUpperCase(),
      bpm: Number(data.get("bpm")),
      slides,
    });
  }

  return (
    <div className="desktop-modal-backdrop">
      <form className="desktop-modal" onSubmit={submit}>
        <div className="modal-heading">
          <div><span>{initialSong ? "EDITAR CANCION" : "NUEVA CANCION"}</span><h2>{initialSong ? "Actualizar cancion" : "Agregar al repertorio"}</h2><p>Pega la letra. Cada parrafo se convierte en una diapositiva.</p></div>
          <button type="button" onClick={onClose} aria-label="Cerrar">x</button>
        </div>
        <div className="modal-grid two">
          <label>Titulo<input name="title" required autoFocus defaultValue={initialSong?.title} placeholder="Nombre de la cancion" /></label>
          <label>Artista o autor<input name="artist" required defaultValue={initialSong?.artist} placeholder="Nombre del artista" /></label>
        </div>
        <div className="modal-grid two">
          <label>Tono<input name="key" required defaultValue={initialSong?.key} placeholder="G" maxLength={8} /></label>
          <label>BPM<input name="bpm" required type="number" min="20" max="300" defaultValue={initialSong?.bpm ?? 72} /></label>
        </div>
        <label>Letra<textarea name="lyrics" required rows={11} defaultValue={initialSong?.slides.map((slide) => slide.join("\n")).join("\n\n")} placeholder={"Primera linea\nSegunda linea\n\nSiguiente diapositiva\nOtra linea"} /></label>
        <div className="form-help"><strong>Division automatica</strong><span>Deja una linea vacia entre estrofas, coros o diapositivas.</span></div>
        <div className="modal-actions"><button type="button" onClick={onClose}>Cancelar</button><button className="primary-button" type="submit">{initialSong ? "Guardar cambios" : "Guardar cancion"}</button></div>
      </form>
    </div>
  );
}

function AnnouncementForm({ onClose, onCreate }: { onClose: () => void; onCreate: (item: Announcement) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onCreate({
      id: crypto.randomUUID(),
      title: String(data.get("title")).trim(),
      body: String(data.get("body")).trim(),
      color: String(data.get("color")) as AnnouncementColor,
    });
  }

  return (
    <div className="desktop-modal-backdrop">
      <form className="desktop-modal compact" onSubmit={submit}>
        <div className="modal-heading">
          <div><span>NUEVO ANUNCIO</span><h2>Crear franja inferior</h2><p>El anuncio aparecera sobre la letra que este en vivo.</p></div>
          <button type="button" onClick={onClose} aria-label="Cerrar">x</button>
        </div>
        <label>Titulo<input name="title" required autoFocus placeholder="Titulo breve" /></label>
        <label>Mensaje<textarea name="body" required rows={4} placeholder="Informacion para la congregacion" /></label>
        <label>Color<select name="color"><option value="violet">Violeta</option><option value="amber">Ambar</option><option value="blue">Azul</option></select></label>
        <div className="modal-actions"><button type="button" onClick={onClose}>Cancelar</button><button className="primary-button" type="submit">Guardar anuncio</button></div>
      </form>
    </div>
  );
}

function MiniScreen({ title, base, live }: { title: string; base: BaseContent; live?: boolean }) {
  return (
    <section className="monitor-card">
      <header><span className={live ? "live-dot" : ""}>{title}</span>{live && <b>EN VIVO</b>}</header>
      <div className={`monitor-screen mini-${base.kind} ${base.kind === "song" ? `theme-${base.theme}` : ""}`}>
        {base.kind === "song" && <p>{base.lines.map((line, index) => <span key={`${line}-${index}`}>{line}</span>)}</p>}
        {base.kind === "logo" && <div className="mini-logo"><i>W</i><span>WorshipForge</span></div>}
        {base.kind === "blank" && <small>PANTALLA EN NEGRO</small>}
      </div>
    </section>
  );
}

function Control() {
  const [songs, setSongs] = useState<Song[]>(() => readStored(SONGS_KEY, []));
  const [announcements, setAnnouncements] = useState<Announcement[]>(() => readStored(ANNOUNCEMENTS_KEY, []));
  const [programIds, setProgramIds] = useState<string[]>(() => readStored(PROGRAM_KEY, []));
  const [serviceName, setServiceName] = useState(() => localStorage.getItem(SERVICE_KEY) ?? "Servicio sin titulo");
  const [selectedId, setSelectedId] = useState("");
  const [previewSlide, setPreviewSlide] = useState(0);
  const [liveSongId, setLiveSongId] = useState("");
  const [liveSlide, setLiveSlide] = useState<number | null>(null);
  const [theme, setTheme] = useState<Theme>("midnight");
  const [fontScale, setFontScale] = useState(100);
  const [displays, setDisplays] = useState<DisplayInfo[]>([]);
  const [displayId, setDisplayId] = useState<number>();
  const [query, setQuery] = useState("");
  const [libraryTab, setLibraryTab] = useState<"songs" | "announcements">("songs");
  const [dialog, setDialog] = useState<"song" | "announcement" | null>(null);
  const [editingSongId, setEditingSongId] = useState<string | null>(null);
  const [projection, setProjection] = useState<ProjectionState>({ base: { kind: "blank" } });
  const [outputOpen, setOutputOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const visibleSongs = useMemo(
    () => songs.filter((item) => `${item.title} ${item.artist}`.toLowerCase().includes(query.toLowerCase())),
    [query, songs],
  );
  const program = programIds.map((id) => songs.find((song) => song.id === id)).filter((song): song is Song => Boolean(song));
  const selectedSong = songs.find((item) => item.id === selectedId);
  const previewBase: BaseContent = selectedSong
    ? { kind: "song", title: selectedSong.title, subtitle: selectedSong.artist, lines: selectedSong.slides[previewSlide] ?? [], theme, fontScale }
    : { kind: "blank" };

  useEffect(() => localStorage.setItem(SONGS_KEY, JSON.stringify(songs)), [songs]);
  useEffect(() => localStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(announcements)), [announcements]);
  useEffect(() => localStorage.setItem(PROGRAM_KEY, JSON.stringify(programIds)), [programIds]);
  useEffect(() => localStorage.setItem(SERVICE_KEY, serviceName), [serviceName]);
  useEffect(() => {
    void window.worshipforge.listDisplays().then((items) => {
      setDisplays(items);
      setDisplayId((items.find((item) => !item.primary) ?? items[0])?.id);
    });
    void window.worshipforge.isOutputOpen().then(setOutputOpen);
    return window.worshipforge.onOutputState(setOutputOpen);
  }, []);
  async function syncSongs() {
    setSyncing(true);
    try {
      const response = await fetch(API_URL, { headers: { "X-Church-Id": LOCAL_CHURCH_ID } });
      if (!response.ok) throw new Error("Song sync failed");
      let items = await response.json() as Array<{
        id: string;
        title: string;
        artist: string;
        key: string;
        bpm: number;
        slides: string[];
      }>;
      const remoteIds = new Set(items.map((item) => item.id));
      const cachedSongs = readStored<Song[]>(SONGS_KEY, []);
      const pendingSongs = cachedSongs.filter((item) => !remoteIds.has(item.id));
      if (pendingSongs.length) {
        const uploaded = await Promise.all(pendingSongs.map(async (item) => {
          const uploadResponse = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json", "X-Church-Id": LOCAL_CHURCH_ID },
            body: JSON.stringify({
              title: item.title,
              artist: item.artist,
              key: item.key,
              bpm: item.bpm,
              tags: [],
              slides: item.slides.map((slide) => slide.join(" / ")),
            }),
          });
          if (!uploadResponse.ok) throw new Error("Song upload failed");
          return uploadResponse.json() as Promise<typeof items[number]>;
        }));
        items = [...items, ...uploaded];
      }
      setSongs(items.map((item) => ({
        id: item.id,
        title: item.title,
        artist: item.artist,
        key: item.key,
        bpm: item.bpm,
        slides: item.slides.map((slide) => slide.split(/\s*\/\s*|\n/).filter(Boolean)),
      })));
    } catch {
      console.warn("Usando el repertorio guardado en este equipo.");
    } finally {
      setSyncing(false);
    }
  }
  useEffect(() => {
    void syncSongs();
    const interval = window.setInterval(() => void syncSongs(), 5000);
    return () => window.clearInterval(interval);
  }, []);
  useEffect(() => setPreviewSlide(0), [selectedId]);

  function publish(next: ProjectionState) {
    setProjection(next);
    window.worshipforge.project(next);
  }

  function addToProgram(id: string) {
    setProgramIds((current) => current.includes(id) ? current : [...current, id]);
    setSelectedId(id);
  }

  async function saveSong(song: Song) {
    const editing = Boolean(editingSongId);
    try {
      const response = await fetch(editing ? `${API_URL}/${song.id}` : API_URL, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", "X-Church-Id": LOCAL_CHURCH_ID },
        body: JSON.stringify({
          title: song.title,
          artist: song.artist,
          key: song.key,
          bpm: song.bpm,
          tags: [],
          slides: song.slides.map((slide) => slide.join(" / ")),
        }),
      });
      if (!response.ok) throw new Error("Song save failed");
      const saved = await response.json() as { id: string; title: string; artist: string; key: string; bpm: number; slides: string[] };
      song = { ...saved, slides: saved.slides.map((slide) => slide.split(/\s*\/\s*|\n/).filter(Boolean)) };
    } catch {
      console.warn("La cancion se guardo localmente y se sincronizara despues.");
    }
    setSongs((current) => editing
      ? current.map((item) => item.id === song.id ? song : item)
      : [song, ...current.filter((item) => item.id !== song.id)]);
    setSelectedId(song.id);
    setEditingSongId(null);
    setDialog(null);
    if (!editing) addToProgram(song.id);
  }

  function addAnnouncement(item: Announcement) {
    setAnnouncements((current) => [item, ...current]);
    setDialog(null);
    setLibraryTab("announcements");
  }

  function sendSlide(index = previewSlide) {
    if (!selectedSong) return;
    const safe = Math.min(selectedSong.slides.length - 1, Math.max(0, index));
    setPreviewSlide(safe);
    setLiveSongId(selectedSong.id);
    setLiveSlide(safe);
    publish({
      ...projection,
      base: {
        kind: "song",
        title: selectedSong.title,
        subtitle: selectedSong.artist,
        lines: selectedSong.slides[safe],
        theme,
        fontScale,
      },
    });
  }

  function move(direction: -1 | 1) {
    if (!selectedSong) return;
    sendSlide(previewSlide + direction);
  }

  function showAnnouncement(item: Announcement) {
    publish({ ...projection, announcement: item });
  }

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLSelectElement) return;
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight" || event.key === " ") {
        event.preventDefault();
        move(1);
      }
      if (event.key === "Enter") sendSlide();
      if (event.key.toLowerCase() === "b") publish({ ...projection, base: { kind: "blank" } });
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  return (
    <main className="desktop-shell">
      <header className="desktop-topbar">
        <div className="desktop-brand"><i>W</i><span><strong>WorshipForge</strong><small>Presentacion</small></span></div>
        <div className="service-field"><small>PROGRAMA ACTUAL</small><input value={serviceName} onChange={(event) => setServiceName(event.target.value)} aria-label="Nombre del servicio" /></div>
        <div className="top-actions">
          <select value={displayId ?? ""} onChange={(event) => setDisplayId(Number(event.target.value))}>
            {displays.map((display) => <option key={display.id} value={display.id}>{display.label || `Pantalla ${display.id}`}{display.primary ? " (principal)" : ""}</option>)}
          </select>
          <button className="output-button" type="button" disabled={outputOpen} onClick={() => window.worshipforge.openOutput(displayId)}>Abrir salida</button>
          <button className="close-output-button" type="button" disabled={!outputOpen} onClick={() => window.worshipforge.closeOutput()}>Cerrar salida</button>
        </div>
      </header>

      <nav className="quick-bar">
        <button type="button" onClick={() => publish({ ...projection, base: { kind: "blank" } })}><span className="black-chip" />Negro <kbd>B</kbd></button>
        <button type="button" onClick={() => publish({ ...projection, base: { kind: "logo" } })}><span className="logo-chip">W</span>Logo</button>
        <button type="button" onClick={() => publish({ ...projection, announcement: undefined })}><span className="clear-chip">x</span>Quitar anuncio</button>
        <span className="quick-separator" />
        <div className="theme-tools"><small>TEMA</small>{(Object.keys(themeLabels) as Theme[]).map((item) => <button className={`theme-swatch ${item} ${theme === item ? "active" : ""}`} title={themeLabels[item]} type="button" key={item} onClick={() => setTheme(item)} />)}</div>
        <label className="font-tool">TEXTO <input type="range" min="75" max="125" step="5" value={fontScale} onChange={(event) => setFontScale(Number(event.target.value))} /><b>{fontScale}%</b></label>
      </nav>

      <div className="desktop-workspace">
        <aside className="library-panel">
          <div className="panel-heading"><div><strong>Biblioteca</strong><small>Web + copia local</small></div><span className="heading-actions"><button type="button" onClick={() => void syncSongs()}>{syncing ? "..." : "Actualizar"}</button>{libraryTab === "songs" && selectedSong && <button type="button" onClick={() => { setEditingSongId(selectedSong.id); setDialog("song"); }}>Editar</button>}<button type="button" onClick={() => { setEditingSongId(null); setDialog(libraryTab === "songs" ? "song" : "announcement"); }}>+ Nuevo</button></span></div>
          <div className="library-tabs">
            <button className={libraryTab === "songs" ? "active" : ""} type="button" onClick={() => setLibraryTab("songs")}>Canciones <b>{songs.length}</b></button>
            <button className={libraryTab === "announcements" ? "active" : ""} type="button" onClick={() => setLibraryTab("announcements")}>Anuncios <b>{announcements.length}</b></button>
          </div>
          {libraryTab === "songs" ? (
            <>
              <input className="desktop-search-input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar titulo o artista" />
              <div className="content-list">
                {visibleSongs.map((item) => (
                  <button className={item.id === selectedId ? "active" : ""} type="button" key={item.id} onClick={() => setSelectedId(item.id)} onDoubleClick={() => addToProgram(item.id)}>
                    <span className="content-icon">♪</span><span><strong>{item.title}</strong><small>{item.artist}</small></span><b>{item.key}</b><i onClick={(event) => { event.stopPropagation(); addToProgram(item.id); }}>+</i>
                  </button>
                ))}
                {!visibleSongs.length && <div className="sidebar-empty"><strong>Sin canciones</strong><span>Agrega una cancion para comenzar tu repertorio.</span><button type="button" onClick={() => setDialog("song")}>Agregar cancion</button></div>}
              </div>
            </>
          ) : (
            <div className="content-list announcement-list">
              {announcements.map((item) => (
                <button type="button" key={item.id} onDoubleClick={() => showAnnouncement(item)}>
                  <span className={`announcement-color color-${item.color}`} /><span><strong>{item.title}</strong><small>{item.body}</small></span><i onClick={(event) => { event.stopPropagation(); showAnnouncement(item); }}>LIVE</i>
                </button>
              ))}
              {!announcements.length && <div className="sidebar-empty"><strong>Sin anuncios</strong><span>Crea mensajes para mostrarlos en la parte inferior.</span><button type="button" onClick={() => setDialog("announcement")}>Crear anuncio</button></div>}
            </div>
          )}
          <footer className="storage-status"><i /><span><strong>Modo local</strong><small>Disponible sin internet</small></span></footer>
        </aside>

        <section className="operator-area">
          <div className="monitors">
            <MiniScreen title="VISTA PREVIA" base={previewBase} />
            <MiniScreen title="SALIDA" base={projection.base} live />
          </div>

          <div className="slide-area">
            <header>
              <div><strong>{selectedSong?.title ?? "Selecciona una cancion"}</strong><small>{selectedSong ? `${selectedSong.artist} / Tono ${selectedSong.key} / ${selectedSong.bpm} BPM` : "Elige contenido de la biblioteca o del programa"}</small></div>
              <div className="transport-controls">
                <button type="button" onClick={() => move(-1)} aria-label="Anterior">&lt;</button>
                <button className="go-live" type="button" disabled={!selectedSong} onClick={() => sendSlide()}>ENVIAR EN VIVO</button>
                <button type="button" onClick={() => move(1)} aria-label="Siguiente">&gt;</button>
              </div>
            </header>
            <div className="slide-grid">
              {selectedSong?.slides.map((slide, index) => (
                <button className={`${previewSlide === index ? "active" : ""} ${liveSongId === selectedSong.id && liveSlide === index ? "live" : ""}`} type="button" key={`${slide.join()}-${index}`} onClick={() => setPreviewSlide(index)} onDoubleClick={() => sendSlide(index)}>
                  <b>{index + 1}</b><p>{slide.map((line, lineIndex) => <span key={`${line}-${lineIndex}`}>{line}</span>)}</p>
                  {liveSongId === selectedSong.id && liveSlide === index && <i>EN VIVO</i>}
                </button>
              ))}
              {!selectedSong && <div className="slides-empty"><span>♪</span><strong>Las diapositivas apareceran aqui</strong><small>Doble clic en una cancion para agregarla al programa.</small></div>}
            </div>
          </div>
        </section>

        <aside className="program-panel">
          <div className="panel-heading"><div><strong>Programa</strong><small>{program.length} elementos</small></div><button type="button" onClick={() => setProgramIds([])}>Limpiar</button></div>
          <div className="program-list">
            {program.map((item, index) => (
              <button className={`${item.id === selectedId ? "active" : ""} ${item.id === liveSongId ? "live" : ""}`} type="button" key={item.id} onClick={() => setSelectedId(item.id)} onDoubleClick={() => { setSelectedId(item.id); setPreviewSlide(0); }}>
                <b>{String(index + 1).padStart(2, "0")}</b>
                <span><strong>{item.title}</strong><small>{item.artist} / {item.slides.length} diapositivas</small></span>
                {item.id === liveSongId ? <i>LIVE</i> : <i className="remove-item" onClick={(event) => { event.stopPropagation(); setProgramIds((current) => current.filter((id) => id !== item.id)); }}>x</i>}
              </button>
            ))}
            {!program.length && <div className="program-empty"><span>+</span><strong>Programa vacio</strong><small>Usa el boton + de una cancion o haz doble clic para agregarla.</small></div>}
          </div>
          <div className="program-help"><strong>CONTROL RAPIDO</strong><span><kbd>←</kbd><kbd>→</kbd> cambiar</span><span><kbd>Enter</kbd> enviar</span><span><kbd>B</kbd> negro</span></div>
        </aside>
      </div>

      <footer className="desktop-footer">
        <span><i className="status-dot" />Salida conectada</span>
        <strong>{liveSongId && liveSlide !== null ? `En vivo: ${songs.find((item) => item.id === liveSongId)?.title ?? ""} / diapositiva ${liveSlide + 1}` : projection.base.kind === "logo" ? "Logo en vivo" : "Salida lista"}</strong>
      </footer>

      {dialog === "song" && <SongForm initialSong={songs.find((item) => item.id === editingSongId)} onClose={() => { setEditingSongId(null); setDialog(null); }} onSave={saveSong} />}
      {dialog === "announcement" && <AnnouncementForm onClose={() => setDialog(null)} onCreate={addAnnouncement} />}
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>{window.location.hash === "#output" ? <Output /> : <Control />}</StrictMode>,
);

import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Keyboard,
  Maximize2,
  Megaphone,
  MonitorUp,
  Music2,
  Palette,
  Radio,
  Search,
  Settings2,
  Type,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "../components/PageHeader";
import { useWorkspace } from "../state/WorkspaceContext";
import type { ProjectionAlignment, ProjectionTheme } from "../types";

const themeStyles: Record<ProjectionTheme, string> = {
  forest: "from-[#34412d] via-[#192019] to-[#090b09]",
  midnight: "from-[#29364d] via-[#141923] to-[#08090d]",
  warm: "from-[#57412d] via-[#241c16] to-[#0d0a08]",
};

export function ProjectionPage() {
  const { songs, announcements, projection, project } = useWorkspace();
  const [selectedSongId, setSelectedSongId] = useState(songs[0]?.id ?? "");
  const [previewSlide, setPreviewSlide] = useState(0);
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState<ProjectionTheme>("forest");
  const [alignment, setAlignment] = useState<ProjectionAlignment>("center");
  const [fontScale, setFontScale] = useState(100);
  const [announcementMode, setAnnouncementMode] = useState<"lower-third" | "fullscreen">("lower-third");
  const [showSettings, setShowSettings] = useState(false);

  const visibleSongs = useMemo(
    () => songs.filter((item) =>
      `${item.title} ${item.artist}`.toLowerCase().includes(query.toLowerCase()),
    ),
    [query, songs],
  );
  const song = songs.find((item) => item.id === selectedSongId) ?? songs[0];
  const previewLines = song?.lyrics[previewSlide]?.split(" / ") ?? [];
  const nextLines = song?.lyrics[previewSlide + 1]?.split(" / ") ?? [];

  useEffect(() => {
    setPreviewSlide(0);
  }, [selectedSongId]);

  function sendSlide(index = previewSlide) {
    if (!song) return;
    const safeIndex = Math.min(song.lyrics.length - 1, Math.max(0, index));
    setPreviewSlide(safeIndex);
    project({
      kind: "song",
      title: song.title,
      subtitle: song.artist,
      lines: song.lyrics[safeIndex].split(" / "),
      theme,
      alignment,
      fontScale,
    });
  }

  function goLive(direction: -1 | 1) {
    sendSlide(previewSlide + direction);
  }

  function openDisplay() {
    const display = window.open("/display", "worshipforge-display", "popup=yes");
    display?.focus();
  }

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
      if (event.key === "ArrowLeft") goLive(-1);
      if (event.key === "ArrowRight" || event.key === " ") {
        event.preventDefault();
        goLive(1);
      }
      if (event.key.toLowerCase() === "b") project({ kind: "blank" });
      if (event.key === "Enter") sendSlide();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  return (
    <div className="page !max-w-[1440px]">
      <PageHeader
        eyebrow="PROYECCIÓN EN VIVO"
        title="Cabina"
        description="Prepara contenido con confianza y envíalo a la congregación cuando esté listo."
        actions={
          <>
            <button className="button outline" type="button" onClick={() => setShowSettings((value) => !value)}>
              <Settings2 size={17} /> Apariencia
            </button>
            <button className="button primary" type="button" onClick={openDisplay}>
              <MonitorUp size={17} /> Abrir salida
            </button>
          </>
        }
      />

      <section className="overflow-hidden rounded-2xl border border-[#292b27] bg-[#141512] shadow-[0_24px_70px_rgba(25,27,20,.18)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 px-5 py-3.5 text-white">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-2 rounded-full bg-[#daff5b]/12 px-3 py-1.5 text-[10px] font-bold tracking-[.12em] text-[#daff5b]">
              <i className="size-1.5 animate-pulse rounded-full bg-[#daff5b]" /> SALIDA CONECTADA
            </span>
            <span className="hidden text-[11px] text-white/35 sm:inline">Sesión local de proyección</span>
          </div>
          <div className="flex items-center gap-2">
            <button className="console-button" type="button" onClick={() => project({ kind: "blank" })}>
              <EyeOff size={15} /> Negro <kbd>B</kbd>
            </button>
            <button className="console-button" type="button" onClick={openDisplay}>
              <Maximize2 size={15} /> Pantalla
            </button>
          </div>
        </div>

        {showSettings && (
          <div className="grid gap-5 border-b border-white/8 bg-[#1b1c18] px-5 py-4 text-white md:grid-cols-3">
            <div>
              <span className="console-label"><Palette size={13} /> TEMA</span>
              <div className="mt-2 flex gap-2">
                {(["forest", "midnight", "warm"] as ProjectionTheme[]).map((item) => (
                  <button
                    className={`theme-dot ${item} ${theme === item ? "active" : ""}`}
                    type="button"
                    key={item}
                    onClick={() => setTheme(item)}
                    aria-label={`Tema ${item}`}
                  >
                    {theme === item && <Check size={12} />}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="console-label"><Type size={13} /> TAMAÑO DE LETRA · {fontScale}%</span>
              <input
                className="mt-3 w-full accent-[#daff5b]"
                type="range"
                min="75"
                max="125"
                step="5"
                value={fontScale}
                onChange={(event) => setFontScale(Number(event.target.value))}
              />
            </div>
            <div>
              <span className="console-label">ALINEACIÓN</span>
              <div className="mt-2 flex rounded-lg bg-black/25 p-1">
                {(["center", "left"] as ProjectionAlignment[]).map((item) => (
                  <button
                    className={`flex-1 rounded-md px-3 py-1.5 text-[11px] ${alignment === item ? "bg-white/10 text-white" : "text-white/40"}`}
                    type="button"
                    key={item}
                    onClick={() => setAlignment(item)}
                  >
                    {item === "center" ? "Centrada" : "Izquierda"}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {songs.length === 0 ? (
          <div className="grid min-h-[580px] place-items-center p-8 text-center">
            <div className="max-w-md">
              <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-[#daff5b]/10 text-[#daff5b]"><Music2 size={27} /></span>
              <h2 className="mt-5 font-heading text-2xl font-bold text-white">Agrega canciones para comenzar</h2>
              <p className="mt-2 text-sm leading-relaxed text-white/45">La cabina mostrará aquí las canciones y sus diapositivas. Puedes agregarlas desde el repertorio.</p>
              <a className="button primary mt-6" href="/songs">Ir a canciones</a>
            </div>
          </div>
        ) : (
        <div className="grid min-h-[650px] lg:grid-cols-[260px_minmax(0,1fr)_290px]">
          <aside className="border-b border-white/8 bg-[#191a16] lg:border-b-0 lg:border-r">
            <div className="border-b border-white/8 p-4">
              <div className="console-search">
                <Search size={15} />
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar canción..." />
              </div>
            </div>
            <div className="max-h-[560px] overflow-y-auto p-2">
              <span className="console-label px-2">REPERTORIO · {songs.length}</span>
              <div className="mt-2 grid gap-1">
                {visibleSongs.map((item) => (
                  <button
                    className={`song-cue ${item.id === song?.id ? "active" : ""}`}
                    type="button"
                    key={item.id}
                    onClick={() => setSelectedSongId(item.id)}
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/5 text-white/35"><Music2 size={15} /></span>
                    <span className="min-w-0 flex-1">
                      <strong>{item.title}</strong>
                      <small>{item.artist}</small>
                    </span>
                    <span className="rounded-md bg-white/5 px-2 py-1 text-[9px] text-white/40">{item.key}</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <main className="flex min-w-0 flex-col bg-[#10110f] p-4 sm:p-6">
            <div className="mb-3 flex items-center justify-between">
              <span className="console-label text-[#daff5b]"><Eye size={13} /> VISTA PREVIA</span>
              <span className="text-[10px] text-white/30">{song ? `${song.title} · ${song.key} · ${song.bpm} BPM` : ""}</span>
            </div>
            <div className={`relative flex aspect-video w-full items-center overflow-hidden rounded-xl bg-gradient-to-br ${themeStyles[theme]} p-[7%] shadow-2xl`}>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_15%,rgba(218,255,91,.12),transparent_55%)]" />
              <div
                className={`relative flex w-full flex-col font-heading font-semibold leading-[1.18] tracking-[-.04em] text-white [text-shadow:0_4px_24px_#000] ${alignment === "center" ? "items-center text-center" : "items-start text-left"}`}
                style={{ fontSize: `clamp(24px, ${fontScale / 25}vw, 60px)` }}
              >
                {previewLines.map((line) => <span key={line}>{line}</span>)}
              </div>
              <span className="absolute bottom-4 left-0 right-0 text-center text-[8px] uppercase tracking-[.22em] text-white/25">
                {song?.title} · {song?.artist}
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
              <div className="rounded-xl border border-white/8 bg-white/[.025] p-3">
                <span className="console-label">SIGUIENTE</span>
                <div className="mt-2 min-h-12 text-sm leading-relaxed text-white/45">
                  {nextLines.length ? nextLines.map((line) => <span className="block" key={line}>{line}</span>) : "Fin de la canción"}
                </div>
              </div>
              <div className="flex items-center justify-center gap-2">
                <button className="transport-key" type="button" onClick={() => goLive(-1)} aria-label="Anterior"><ArrowLeft size={18} /></button>
                <button className="go-live-button" type="button" onClick={() => sendSlide()}>
                  <Radio size={16} /> ENVIAR EN VIVO <kbd>↵</kbd>
                </button>
                <button className="transport-key" type="button" onClick={() => goLive(1)} aria-label="Siguiente"><ArrowRight size={18} /></button>
              </div>
            </div>
          </main>

          <aside className="border-t border-white/8 bg-[#191a16] lg:border-l lg:border-t-0">
            <div className="border-b border-white/8 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="console-label">DIAPOSITIVAS</span>
                  <h3 className="mt-1 truncate font-heading text-sm font-semibold text-white">{song?.title}</h3>
                </div>
                <ChevronDown className="text-white/30" size={16} />
              </div>
            </div>
            <div className="max-h-[355px] overflow-y-auto p-3">
              <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
                {song?.lyrics.map((lyrics, index) => (
                  <button
                    className={`console-slide ${previewSlide === index ? "active" : ""}`}
                    type="button"
                    key={`${lyrics}-${index}`}
                    onClick={() => setPreviewSlide(index)}
                    onDoubleClick={() => sendSlide(index)}
                  >
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <p>{lyrics.replaceAll(" / ", "\n")}</p>
                    {previewSlide === index && <i>PREVIEW</i>}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-white/8 p-3">
              <div className="mb-3 flex items-center justify-between">
                <span className="console-label"><Megaphone size={13} /> ANUNCIOS</span>
                <div className="flex rounded-md bg-black/25 p-0.5">
                  <button className={`px-2 py-1 text-[9px] ${announcementMode === "lower-third" ? "rounded bg-white/10 text-white" : "text-white/35"}`} type="button" onClick={() => setAnnouncementMode("lower-third")}>Franja</button>
                  <button className={`px-2 py-1 text-[9px] ${announcementMode === "fullscreen" ? "rounded bg-white/10 text-white" : "text-white/35"}`} type="button" onClick={() => setAnnouncementMode("fullscreen")}>Completo</button>
                </div>
              </div>
              <div className="grid max-h-40 gap-1.5 overflow-y-auto">
                {announcements.map((item) => (
                  <button
                    className="announcement-cue"
                    type="button"
                    key={item.id}
                    onClick={() => project({ kind: "announcement", title: item.title, body: item.body, color: item.color, display: announcementMode })}
                  >
                    <span className={`announcement-color ${item.color}`} />
                    <span><strong>{item.title}</strong><small>{item.body}</small></span>
                    <ArrowRight size={13} />
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-white/8 bg-[#1b1c18] px-5 py-2.5 text-[10px] text-white/30">
          <span className="flex items-center gap-2"><Keyboard size={14} /> ← anterior · → siguiente · Enter enviar · B negro</span>
          <span>{projection.kind === "blank" ? "Salida en negro" : projection.kind === "song" ? `En vivo: ${projection.title}` : `Anuncio: ${projection.title}`}</span>
        </footer>
      </section>
    </div>
  );
}

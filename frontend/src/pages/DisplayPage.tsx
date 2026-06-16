import { Maximize, MonitorOff } from "lucide-react";
import { useEffect, useState } from "react";
import { PROJECTION_CHANNEL, PROJECTION_KEY } from "../state/WorkspaceContext";
import type { ProjectionContent, ProjectionTheme } from "../types";

const songBackground: Record<ProjectionTheme, string> = {
  forest: "from-[#34412d] via-[#192019] to-[#080a08]",
  midnight: "from-[#29364d] via-[#141923] to-[#07080c]",
  warm: "from-[#57412d] via-[#241c16] to-[#0c0907]",
};
const announcementBackground = {
  violet: "from-[#75589c] via-[#392c49] to-[#17131d]",
  amber: "from-[#a77c32] via-[#49351e] to-[#19140e]",
  blue: "from-[#477d9f] via-[#263d4c] to-[#10171c]",
};

function readProjection(): ProjectionContent {
  try {
    const stored = localStorage.getItem(PROJECTION_KEY);
    return stored ? JSON.parse(stored) as ProjectionContent : { kind: "blank" };
  } catch {
    return { kind: "blank" };
  }
}

export function DisplayPage() {
  const [content, setContent] = useState<ProjectionContent>(readProjection);
  const [transitionKey, setTransitionKey] = useState(0);

  useEffect(() => {
    const update = (next: ProjectionContent) => {
      setContent(next);
      setTransitionKey((value) => value + 1);
    };
    const channel = new BroadcastChannel(PROJECTION_CHANNEL);
    channel.onmessage = (event: MessageEvent<ProjectionContent>) => update(event.data);
    const handleStorage = (event: StorageEvent) => {
      if (event.key === PROJECTION_KEY && event.newValue) update(JSON.parse(event.newValue) as ProjectionContent);
    };
    window.addEventListener("storage", handleStorage);
    return () => {
      channel.close();
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  async function enterFullscreen() {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
  }

  const background = content.kind === "announcement"
    ? announcementBackground[content.color]
    : songBackground[content.kind === "song" ? content.theme ?? "forest" : "forest"];

  return (
    <main className={`group relative grid h-screen w-screen cursor-none place-items-center overflow-hidden bg-gradient-to-br ${content.kind === "blank" ? "!bg-black !from-black !to-black" : background} text-white`}>
      {content.kind !== "blank" && (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_15%,rgba(218,255,91,.12),transparent_58%)]" />
          <div className="absolute inset-0 opacity-[.035] [background-image:linear-gradient(rgba(255,255,255,.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.8)_1px,transparent_1px)] [background-size:60px_60px]" />
        </>
      )}

      {content.kind === "song" && (
        <section
          key={transitionKey}
          className={`projection-fade relative flex w-[86vw] flex-col ${content.alignment === "left" ? "items-start text-left" : "items-center text-center"}`}
        >
          <div
            className="flex flex-col font-heading font-semibold leading-[1.16] tracking-[-.045em] [text-shadow:0_5px_35px_#000]"
            style={{ fontSize: `clamp(42px, ${(content.fontScale ?? 100) * .065}vw, 108px)` }}
          >
            {content.lines.map((line) => <span key={line}>{line}</span>)}
          </div>
          <span className={`mt-12 text-[clamp(11px,1vw,17px)] uppercase tracking-[.24em] text-white/35 ${content.alignment === "left" ? "self-start" : ""}`}>
            {content.title} · {content.subtitle}
          </span>
        </section>
      )}

      {content.kind === "announcement" && content.display !== "lower-third" && (
        <section key={transitionKey} className="projection-fade relative max-w-[80vw] text-center">
          <span className="mb-7 inline-flex rounded-full border border-white/15 bg-white/8 px-5 py-2 text-xs font-bold uppercase tracking-[.18em] text-white/60">Anuncio</span>
          <h1 className="font-heading text-[clamp(52px,8vw,120px)] font-bold leading-none tracking-[-.05em] [text-shadow:0_4px_30px_#0008]">{content.title}</h1>
          <p className="mx-auto mt-8 max-w-5xl text-[clamp(22px,3vw,48px)] leading-snug text-white/75">{content.body}</p>
        </section>
      )}

      {content.kind === "announcement" && content.display === "lower-third" && (
        <section key={transitionKey} className="projection-lower-third absolute inset-x-[5vw] bottom-[6vh] flex overflow-hidden rounded-2xl border border-white/10 bg-black/80 shadow-2xl backdrop-blur-xl">
          <div className={`w-3 bg-gradient-to-b ${content.color === "amber" ? "from-[#ffce71] to-[#bd7d24]" : content.color === "blue" ? "from-[#78c8ef] to-[#39728d]" : "from-[#c8a5f2] to-[#76549d]"}`} />
          <div className="flex-1 px-[3vw] py-[2.4vh]">
            <span className="text-[clamp(10px,.8vw,14px)] font-bold uppercase tracking-[.18em] text-[#daff5b]">Información</span>
            <div className="mt-2 flex items-baseline gap-[2vw]">
              <h2 className="font-heading text-[clamp(24px,3vw,50px)] font-bold">{content.title}</h2>
              <p className="text-[clamp(17px,1.8vw,30px)] text-white/65">{content.body}</p>
            </div>
          </div>
        </section>
      )}

      {content.kind === "blank" && (
        <div className="flex flex-col items-center gap-3 text-white/15">
          <MonitorOff size={42} />
          <span className="text-xs uppercase tracking-[.2em]">Salida en negro</span>
        </div>
      )}

      <button className="fixed right-5 top-5 flex cursor-pointer items-center gap-2 rounded-lg bg-black/45 px-4 py-3 text-xs text-white/70 opacity-0 backdrop-blur transition group-hover:opacity-100" type="button" onClick={enterFullscreen}>
        <Maximize size={16} /> Pantalla completa
      </button>
    </main>
  );
}

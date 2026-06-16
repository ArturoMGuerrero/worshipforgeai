import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Announcement, ProjectionContent, ServicePlan, Song } from "../types";

const SONGS_KEY = "worshipforge:songs";
const ANNOUNCEMENTS_KEY = "worshipforge:announcements";
const SERVICES_KEY = "worshipforge:services";
const CLEANUP_KEY = "worshipforge:demo-cleanup-v1";
const LOCAL_CHURCH_ID = "00000000-0000-0000-0000-000000000001";
export const PROJECTION_KEY = "worshipforge:projection";
export const PROJECTION_CHANNEL = "worshipforge-live";

type NewSong = Omit<Song, "id" | "lastUsed">;
type NewAnnouncement = Omit<Announcement, "id">;
type NewService = Omit<ServicePlan, "id" | "items" | "status">;

type WorkspaceValue = {
  songs: Song[];
  announcements: Announcement[];
  services: ServicePlan[];
  projection: ProjectionContent;
  addSong: (song: NewSong) => Promise<Song>;
  updateSong: (id: string, song: NewSong) => Promise<Song>;
  addAnnouncement: (announcement: NewAnnouncement) => Announcement;
  addService: (service: NewService) => ServicePlan;
  project: (content: ProjectionContent) => void;
};

const WorkspaceContext = createContext<WorkspaceValue | null>(null);

function readStored<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [songs, setSongs] = useState<Song[]>(() => readStored(SONGS_KEY, []));
  const [announcements, setAnnouncements] = useState<Announcement[]>(() => readStored(ANNOUNCEMENTS_KEY, []));
  const [services, setServices] = useState<ServicePlan[]>(() => readStored(SERVICES_KEY, []));
  const [projection, setProjection] = useState<ProjectionContent>(() =>
    readStored(PROJECTION_KEY, { kind: "blank" } as ProjectionContent),
  );

  useEffect(() => {
    localStorage.setItem(SONGS_KEY, JSON.stringify(songs));
  }, [songs]);

  useEffect(() => {
    const controller = new AbortController();
    async function synchronizeSongs() {
      try {
        const response = await fetch("/api/songs", {
          headers: { "X-Church-Id": LOCAL_CHURCH_ID },
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("No se pudo cargar el repertorio");
        let items = await response.json() as Array<{
          id: string;
          title: string;
          artist: string;
          key: string;
          bpm: number;
          tags: string[];
          slides: string[];
        }>;
        const cachedSongs = readStored<Song[]>(SONGS_KEY, []);
        const remoteIds = new Set(items.map((item) => item.id));
        const pendingLocalSongs = cachedSongs.filter((song) => !remoteIds.has(song.id));
        if (pendingLocalSongs.length > 0) {
          const migrated = await Promise.all(pendingLocalSongs.map(async (song) => {
            const uploadResponse = await fetch("/api/songs", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "X-Church-Id": LOCAL_CHURCH_ID,
              },
              body: JSON.stringify({
                title: song.title,
                artist: song.artist,
                key: song.key,
                bpm: song.bpm,
                tags: song.tags,
                slides: song.lyrics,
              }),
            });
            if (!uploadResponse.ok) throw new Error("No se pudo migrar el repertorio local");
            return uploadResponse.json() as Promise<typeof items[number]>;
          }));
          items = [...items, ...migrated];
        }
        setSongs(items.map((item) => ({
          ...item,
          duration: "0:00",
          lastUsed: "Sin usar",
          lyrics: item.slides,
        })));
      } catch (error: unknown) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        console.warn("Usando repertorio local sin conexion al servidor.");
      }
    }
    void synchronizeSongs();
    const interval = window.setInterval(() => void synchronizeSongs(), 5000);
    const handleFocus = () => void synchronizeSongs();
    window.addEventListener("focus", handleFocus);
    return () => {
      controller.abort();
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(announcements));
  }, [announcements]);

  useEffect(() => {
    localStorage.setItem(SERVICES_KEY, JSON.stringify(services));
  }, [services]);

  useEffect(() => {
    if (localStorage.getItem(CLEANUP_KEY)) return;
    const demoSongIds = new Set(["s-1", "s-2", "s-3", "s-4", "s-5"]);
    const demoAnnouncementIds = new Set(["a-1", "a-2", "a-3"]);
    setSongs((current) => current.filter((item) => !demoSongIds.has(item.id)));
    setAnnouncements((current) => current.filter((item) => !demoAnnouncementIds.has(item.id)));
    setProjection({ kind: "blank" });
    localStorage.setItem(PROJECTION_KEY, JSON.stringify({ kind: "blank" }));
    localStorage.setItem(CLEANUP_KEY, "done");
  }, []);

  const addSong = useCallback(async (song: NewSong) => {
    const response = await fetch("/api/songs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Church-Id": LOCAL_CHURCH_ID,
      },
      body: JSON.stringify({
        title: song.title,
        artist: song.artist,
        key: song.key,
        bpm: song.bpm,
        tags: song.tags,
        slides: song.lyrics,
      }),
    });
    if (!response.ok) throw new Error("No se pudo guardar la cancion");
    const saved = await response.json() as {
      id: string;
      title: string;
      artist: string;
      key: string;
      bpm: number;
      tags: string[];
      slides: string[];
    };
    const created: Song = {
      ...saved,
      duration: song.duration,
      lastUsed: "Sin usar",
      lyrics: saved.slides,
    };
    setSongs((current) => [created, ...current.filter((item) => item.id !== created.id)]);
    return created;
  }, []);

  const updateSong = useCallback(async (id: string, song: NewSong) => {
    const response = await fetch(`/api/songs/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Church-Id": LOCAL_CHURCH_ID,
      },
      body: JSON.stringify({
        title: song.title,
        artist: song.artist,
        key: song.key,
        bpm: song.bpm,
        tags: song.tags,
        slides: song.lyrics,
      }),
    });
    if (!response.ok) throw new Error("No se pudo actualizar la cancion");
    const saved = await response.json() as {
      id: string;
      title: string;
      artist: string;
      key: string;
      bpm: number;
      tags: string[];
      slides: string[];
    };
    const updated: Song = {
      ...saved,
      duration: song.duration,
      lastUsed: "Sin usar",
      lyrics: saved.slides,
    };
    setSongs((current) => current.map((item) => item.id === id ? updated : item));
    return updated;
  }, []);

  const addAnnouncement = useCallback((announcement: NewAnnouncement) => {
    const created: Announcement = {
      ...announcement,
      id: crypto.randomUUID(),
    };
    setAnnouncements((current) => [created, ...current]);
    return created;
  }, []);

  const addService = useCallback((service: NewService) => {
    const created: ServicePlan = {
      ...service,
      id: crypto.randomUUID(),
      status: "draft",
      items: [],
    };
    setServices((current) => [created, ...current]);
    return created;
  }, []);

  const project = useCallback((content: ProjectionContent) => {
    setProjection(content);
    localStorage.setItem(PROJECTION_KEY, JSON.stringify(content));
    const channel = new BroadcastChannel(PROJECTION_CHANNEL);
    channel.postMessage(content);
    channel.close();
  }, []);

  const value = useMemo(
    () => ({ songs, announcements, services, projection, addSong, updateSong, addAnnouncement, addService, project }),
    [songs, announcements, services, projection, addSong, updateSong, addAnnouncement, addService, project],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider");
  }
  return context;
}

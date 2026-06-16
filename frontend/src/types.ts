export type Song = {
  id: string;
  title: string;
  artist: string;
  key: string;
  bpm: number;
  duration: string;
  tags: string[];
  lastUsed: string;
  lyrics: string[];
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  color: "violet" | "amber" | "blue";
  status: "draft" | "scheduled";
};

export type ProjectionTheme = "forest" | "midnight" | "warm";
export type ProjectionAlignment = "left" | "center";

export type ProjectionContent =
  | {
      kind: "song";
      title: string;
      subtitle: string;
      lines: string[];
      theme?: ProjectionTheme;
      alignment?: ProjectionAlignment;
      fontScale?: number;
    }
  | {
      kind: "announcement";
      title: string;
      body: string;
      color: Announcement["color"];
      display?: "fullscreen" | "lower-third";
    }
  | {
      kind: "blank";
    };

export type ServiceItem = {
  id: string;
  type: "song" | "moment" | "announcement";
  title: string;
  detail: string;
  duration: string;
  status: "ready" | "draft";
};

export type ServicePlan = {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  leader: string;
  teamCount: number;
  status: "draft" | "ready" | "live";
  items: ServiceItem[];
};

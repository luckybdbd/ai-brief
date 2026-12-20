export type TopicId = "pcb" | "cpo" | "semiconductor" | "chip" | "robotics" | "ai";

export type SourceKind = "sample" | "x" | "public";

export type LiveFetchStatus = "waiting_for_key" | "live" | "error";

export interface WatchAccount {
  id: string;
  name: string;
  handle: string;
  note: string;
}

export interface FeedItem {
  id: string;
  kind: SourceKind;
  sample: boolean;
  highValue: boolean;
  title: string;
  summary: string;
  points: string[];
  topics: TopicId[];
  sourceId: string;
  sourceName: string;
  sourceHandle?: string;
  publishedAt: string;
  url?: string;
  originalText?: string;
  analysisId?: string;
}

export interface AnalysisSection {
  heading: string;
  body: string;
}

export interface Analysis {
  id: string;
  itemId: string;
  sample: boolean;
  placeholder: boolean;
  title: string;
  dek: string;
  sourceName: string;
  sourceUrl?: string;
  publishedAt: string;
  verifiedFacts: string[];
  caveats: string[];
  sections: AnalysisSection[];
}

export interface FeedSnapshot {
  generatedAt: string;
  lastUpdated: string;
  refreshIntervalMinutes: number;
  liveFetch: LiveFetchStatus;
  liveFetchMessage: string;
  sampleMode: boolean;
  items: FeedItem[];
  analyses: Analysis[];
}

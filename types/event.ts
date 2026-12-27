export interface Event {
  id: number;
  name: string;
  dates: [string, string][];
  pokemon: string[];
  imageUrl: string;
  newsUrl: string;
  acquisition: string;
  phases: { material: number; start: string; end: string; condition: string; source: string }[];
  exchanges: { material: number; cost: number; item: number; quantity: number }[];
  party?: { pot: number; material: number; reward: number };
}

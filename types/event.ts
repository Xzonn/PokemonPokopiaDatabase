export interface Event {
  id: number;
  name: string;
  dates: [string, string][];
  pokemon: string[];
  imageUrl: string;
  newsUrl: string;
  acquisition: string;
  exchanges: { material: number; cost: number; item: number; quantity: number }[];
  party?: { pot: number; material: number; reward: number };
}

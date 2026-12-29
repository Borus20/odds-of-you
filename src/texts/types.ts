import type { QId } from '../data.ts';
import type { Tier } from '../odds.ts';

/** q: the question, h: how to check it, o: answers in the order of data.ts, s: what the trait does to the iris */
interface Q {
  q: string;
  h: string;
  o: string[];
  n: string;
  s: string[];
}

export interface Dict {
  title: string;
  lead: string;
  start: string;
  note: string;
  onein: string;
  people: string;
  skip: string;
  back: string;
  step: string;
  tiers: Record<Tier, string>;
  you: string;
  rarer: string;
  alike: string;
  nobody: string;
  share: string;
  copy: string;
  copied: string;
  save: string;
  again: string;
  name: string;
  read: string;
  readp: string;
  plain: string;
  stad: string;
  meet: string;
  meetNever: string;
  method: string;
  methodp: string[];
  sources: string;
  rough: string;
  challenge: string;
  challenged: string;
  accept: string;
  duel: string;
  winMe: string;
  winThem: string;
  tie: string;
  same: string;
  none: string;
  friend: string;
  me: string;
  skipped: string;
  text: string;
  see: string;
  nogl: string;
  common: string;
  noNumber: string;
  q: Record<QId, Q>;
}

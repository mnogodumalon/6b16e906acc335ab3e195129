import type { Maengelmeldungen } from './app';

export type EnrichedMaengelmeldungen = Maengelmeldungen & {
  bauhof_teamName: string;
};

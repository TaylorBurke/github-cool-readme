import { ConfigError } from '../../shape.ts';
import { checkWidth } from '../card.ts';
import { widthCols } from '../../display/dmd.ts';
import type { CardDef } from '../card.ts';
import { languagesData, type LanguageItem } from './data.ts';
import { renderLanguages } from './classic.ts';
import { renderDisplayLanguages } from './display.ts';

export interface LanguagesSettings {
  title: string | null;
  /** Entries shown, "Other" included: up to MAX_LANGUAGES, the rows that fit on the card. */
  count: number;
  /** Languages left out: their share is dropped. */
  hide: string[];
  /** Weight per repo; 1 is neutral, 0 leaves it out. */
  repos: Record<string, number>;
  /** Fold the remaining languages into an "Other" entry. */
  other: boolean;
  /** How a language's share is measured: by your commits in each repo (each repo's mix weighted by them),
   * or by raw code size, across your and your organizations' repos you committed to, forks left out. */
  by: 'commits' | 'size';
  /** Percent of the usual card's width, 50 to 100, on the dot styles (classic ignores it); narrower leaves out the counter. */
  width: number;
}

export const MAX_LANGUAGES = 6;

export const languages: CardDef<'languages', LanguagesSettings, LanguageItem[]> = {
  name: 'languages',
  on: true,
  alt: 'Most used languages',
  settings: { title: 'Most used languages', count: 6, hide: [], repos: {}, other: true, by: 'commits', width: 100 },
  shape: { title: 'string?', count: 'number', hide: 'string[]', repos: 'weights', other: 'boolean', by: 'string', width: 'number' },
  check: (s) => {
    if (s.by !== 'commits' && s.by !== 'size') throw new ConfigError('"cards.languages.by" must be "commits" or "size"');
    checkWidth('languages', s.width);
    if (s.count > MAX_LANGUAGES) throw new ConfigError(`"cards.languages.count" must be at most ${MAX_LANGUAGES}, "Other" included`);
  },
  data: languagesData,
  classic: (data, theme, config) => renderLanguages(data, theme, config),
  display: (data, style, config) => renderDisplayLanguages(data, config.cards.languages.title, style, widthCols(config.cards.languages.width)),
};

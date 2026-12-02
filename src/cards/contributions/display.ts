// Notable contributions as a pinball-style display: one repo at a time.

import type { ContributionItem } from './data.ts';
import { describe } from './classic.ts';
import { formatCompact } from '../../text.ts';
import { textCells, textWidth } from '../../display/font.ts';
import { COLS, frame, path, type Style } from '../../display/dmd.ts';
import { fit, titleLine } from '../../display/text.ts';
import { slideshow, type Item } from '../../display/slides.ts';

/** `cols`: narrower than the usual card (cards.contributions.width), which also leaves out the "1/6" counter. */
export function renderDisplayContributions(items: ContributionItem[], title: string | null, style: Style, cols = COLS): string {
  const { look } = style;
  const narrow = cols < COLS;
  const header = titleLine(title, style, cols);
  if (!items.length) {
    return frame({
      title: title ?? 'Notable contributions', desc: 'No contributions to other projects yet.', ...style, css: '', cols,
      body: header + path(style, textCells('NO CONTRIBUTIONS YET', 4, 24), look.lit),
    });
  }

  const slides: Item[][] = items.map((item, i) => {
    const [owner, repo] = item.repo.split('/');
    const counter = `${i + 1}/${items.length}`;
    const counterCol = cols - 4 - textWidth(counter);
    // What happened and when; when that doesn't fit, what happened, without the month.
    const full = describe(item).toUpperCase();
    const said = textWidth(full) <= cols - 8 ? full : full.split(' · ')[0];
    return [
      { text: `*${formatCompact(item.stars).toUpperCase()}`, col: 4, row: 18, scale: 2, shine: true },
      ...(narrow ? [] : [{ text: counter, col: counterCol, row: 18, dim: true }]),
      { text: fit(`${owner}/`.toUpperCase(), cols - 8), col: 4, row: 37, dim: true },
      { text: fit(repo.toUpperCase(), cols - 8), col: 4, row: 46 },
      { text: fit(said, cols - 8), col: 4, row: 57, dim: true },
    ];
  });
  const show = slideshow('c', slides, { col: 0, row: 16, cols, rows: 51 }, style, ['push', 'type', 'wipe']);

  return frame({
    title: title ?? 'Notable contributions',
    desc: items.map((i) => `${i.repo} (${i.stars} stars): ${describe(i)}`).join('. '),
    ...style,
    cols,
    css: show.css,
    body: `<defs>${show.defs}</defs>\n${header}\n${show.markup}`,
  });
}

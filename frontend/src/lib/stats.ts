/**
 * The figures row under the home hero buttons. Shown only when there are at least two figures AND
 * a note saying exactly what they cover and as of when (e.g. "TFQX only, as of …").
 *
 * TODO(content): verified numbers with proof — community size, colleges, projects completed,
 * reports published (content document, item 6). Never put estimates or invented numbers here.
 */
export type Stat = { value: string; label: string };

export const STATS: Stat[] = [];

export const STATS_NOTE = '';

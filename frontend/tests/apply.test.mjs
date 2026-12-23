import assert from 'node:assert/strict';
import { test } from 'node:test';
import { APPLY_URL, NO_OPENINGS_NOTE, studentCta } from '../src/lib/apply.ts';

test('an open opening: "Apply to join" to the default form, no note', () => {
  const r = studentCta({ ok: true, items: [{ id: 'a' }] });
  assert.equal(r.state, 'open');
  assert.deepEqual([r.cta.label, r.cta.href, r.cta.external], ['Apply to join', APPLY_URL, true]);
  assert.equal(r.note, null);
});

test('loaded, none open: "See current openings" with the note, never "Apply to join"', () => {
  const r = studentCta({ ok: true, items: [] });
  assert.equal(r.state, 'none');
  assert.deepEqual([r.cta.label, r.cta.href, r.cta.external], ['See current openings', '/openings', undefined]);
  assert.equal(r.note, NO_OPENINGS_NOTE);
});

test('could not load: "See current openings" only, without guessing "none open"', () => {
  const r = studentCta({ ok: false });
  assert.equal(r.state, 'unknown');
  assert.equal(r.cta.label, 'See current openings');
  assert.equal(r.note, null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeItem, filterItemsByStatus, runFilterBenchmark } from '../src/composables/useCatalogAudit.js';

test('normalizeItem handles missing and null fields from broken_items.json', () => {
  const missingTitle = normalizeItem({ id: 2, active: false });
  assert.equal(missingTitle.title, 'Без названия');
  assert.equal(missingTitle.status, 'done');

  const nullTitle = normalizeItem({ id: 3, title: null, active: true });
  assert.equal(nullTitle.title, 'Без названия');
  assert.equal(nullTitle.status, 'doing');
});

test('filterItemsByStatus filters items accurately', () => {
  const sample = [
    { id: 1, status: 'new' },
    { id: 2, status: 'done' },
    { id: 3, status: 'new' },
  ];
  assert.equal(filterItemsByStatus(sample, 'all').length, 3);
  assert.equal(filterItemsByStatus(sample, 'new').length, 2);
  assert.equal(filterItemsByStatus(sample, 'done').length, 1);
});

test('runFilterBenchmark completes filter_1000 scenario', () => {
  const result = runFilterBenchmark(1000, 50);
  assert.equal(result.count, 1000);
  assert.equal(result.switches, 50);
  assert.ok(result.durationMs >= 0);
});

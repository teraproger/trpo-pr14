import { ref, computed } from 'vue';
import defaultItems from '../data/items.json' with { type: 'json' };

const ALLOWED_STATUSES = ['new', 'doing', 'done'];

export function normalizeItem(rawItem) {
  const safeObj = rawItem && typeof rawItem === 'object' ? rawItem : {};
  const rawTitle = typeof safeObj.title === 'string' ? safeObj.title.trim() : '';
  const title = rawTitle !== '' ? rawTitle : 'Без названия';

  let status = 'new';
  if (ALLOWED_STATUSES.includes(safeObj.status)) {
    status = safeObj.status;
  } else if (typeof safeObj.active === 'boolean') {
    status = safeObj.active ? 'doing' : 'done';
  }

  const parsedPriority = Number(safeObj.priority);
  const priority = Number.isFinite(parsedPriority) && parsedPriority >= 1 ? parsedPriority : 1;

  return {
    id: Number(safeObj.id) || 0,
    title,
    status,
    priority,
  };
}

export function filterItemsByStatus(list, filterId) {
  if (!Array.isArray(list)) {
    return [];
  }
  if (!filterId || filterId === 'all') {
    return list;
  }
  return list.filter((item) => item.status === filterId);
}

export function runFilterBenchmark(count = 1000, switches = 50) {
  const dataset = Array.from({ length: count }, (_, idx) => ({
    id: idx + 1,
    title: `Задача ${idx + 1}`,
    status: ALLOWED_STATUSES[idx % ALLOWED_STATUSES.length],
    priority: (idx % 3) + 1,
  }));

  const start = performance.now();
  let lastCount = 0;
  for (let i = 0; i < switches; i += 1) {
    const statusFilter = ALLOWED_STATUSES[i % ALLOWED_STATUSES.length];
    lastCount = filterItemsByStatus(dataset, statusFilter).length;
  }
  const durationMs = Number((performance.now() - start).toFixed(3));

  return {
    count,
    switches,
    lastCount,
    durationMs,
  };
}

export function useCatalogAudit() {
  const items = ref([]);
  const activeFilter = ref('all');
  const loading = ref(false);
  const errorMessage = ref('');

  function loadItems(sourceItems = defaultItems) {
    loading.value = true;
    errorMessage.value = '';

    try {
      if (!Array.isArray(sourceItems)) {
        throw new Error('Некорректный формат данных списка');
      }
      items.value = sourceItems.map((entry) => normalizeItem(entry));
    } catch (err) {
      errorMessage.value = err.message || 'Ошибка загрузки данных';
      items.value = [];
    } finally {
      loading.value = false;
    }
  }

  function setFilter(filterId) {
    activeFilter.value = filterId;
  }

  function addItem(title, status = 'new', priority = 1) {
    const cleanTitle = String(title || '').trim();
    if (!cleanTitle) {
      return false;
    }

    const maxId = items.value.reduce((max, item) => (item.id > max ? item.id : max), 0);
    items.value.push(
      normalizeItem({
        id: maxId + 1,
        title: cleanTitle,
        status,
        priority,
      }),
    );
    return true;
  }

  function toggleItemStatus(itemId) {
    const target = items.value.find((item) => item.id === itemId);
    if (!target) {
      return;
    }
    const idx = ALLOWED_STATUSES.indexOf(target.status);
    target.status = ALLOWED_STATUSES[(idx + 1) % ALLOWED_STATUSES.length];
  }

  function removeItem(itemId) {
    items.value = items.value.filter((item) => item.id !== itemId);
  }

  const visibleItems = computed(() => filterItemsByStatus(items.value, activeFilter.value));
  const filteredCount = computed(() => visibleItems.value.length);

  return {
    items,
    activeFilter,
    loading,
    errorMessage,
    visibleItems,
    filteredCount,
    loadItems,
    setFilter,
    addItem,
    toggleItemStatus,
    removeItem,
  };
}

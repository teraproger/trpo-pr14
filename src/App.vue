<template>
  <div class="app-shell">
    <header class="app-header">
      <h1>Практическая работа №14 — Аудит и оптимизация Vue 3</h1>
      <span class="counter-badge">Показано: {{ filteredCount }} из {{ items.length }}</span>
    </header>

    <main class="app-main">
      <section class="card-section">
        <h2>Добавить новую задачу</h2>
        <TaskForm @create-item="handleCreateItem" />
      </section>

      <section class="card-section">
        <h2>Каталог, фильтры и негативные кейсы</h2>
        <FilterPanel
          :filters="filters"
          :active-filter="activeFilter"
          :ui-states="uiStates"
          :current-ui-state="currentUiState"
          @update-filter="setFilter"
          @change-ui-state="handleUiStateChange"
        />

        <div class="toolbar-row">
          <button type="button" class="btn-secondary" @click="loadBrokenItems">
            Загрузить broken_items.json
          </button>
          <button type="button" class="btn-secondary" @click="restoreDefaultItems">
            Восстановить items.json
          </button>
          <button type="button" class="btn-secondary" @click="measurePerformance">
            Замер производительности
          </button>
        </div>

        <p v-if="benchmarkResult" class="bench-note">
          {{ benchmarkResult }}
        </p>

        <div v-if="loading || currentUiState === 'loading'" class="state-box loading-state">
          <p>Загрузка данных каталога...</p>
        </div>

        <div v-else-if="errorMessage || currentUiState === 'error'" class="state-box error-state">
          <p>{{ activeErrorText }}</p>
          <button type="button" class="btn-secondary" @click="resetToNormalState">
            Вернуть рабочий режим
          </button>
        </div>

        <div v-else-if="currentUiState === 'empty' || items.length === 0" class="state-box empty-state">
          <p>Список задач пуст (empty).</p>
          <button type="button" class="btn-secondary" @click="restoreDefaultItems">
            Загрузить задачи из items.json
          </button>
        </div>

        <div v-else>
          <ItemList
            :items="visibleItems"
            @toggle-status="toggleItemStatus"
            @remove-item="removeItem"
          />
        </div>
      </section>

      <section class="card-section">
        <h2>Дефекты из bug_cases.json (исправлено)</h2>
        <ul class="audit-list">
          <li v-for="bug in bugCases" :key="bug.id">
            <strong>{{ bug.id }}:</strong> {{ bug.description }}
          </li>
        </ul>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import defaultItems from './data/items.json';
import brokenItems from './data/broken_items.json';
import filtersData from './data/filters.json';
import uiStatesData from './data/ui_states.json';
import bugCasesData from './data/bug_cases.json';
import performanceCasesData from './data/performance_cases.json';
import { useCatalogAudit, runFilterBenchmark } from './composables/useCatalogAudit.js';
import FilterPanel from './components/FilterPanel.vue';
import ItemList from './components/ItemList.vue';
import TaskForm from './components/TaskForm.vue';

const filters = ref(filtersData);
const uiStates = ref(uiStatesData);
const bugCases = ref(bugCasesData);
const currentUiState = ref('success');
const manualError = ref('');
const benchmarkResult = ref('');

const {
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
} = useCatalogAudit();

const activeErrorText = computed(() => {
  if (errorMessage.value) {
    return errorMessage.value;
  }
  return manualError.value || 'Test error';
});

onMounted(() => {
  loadItems(defaultItems);
  currentUiState.value = items.value.length > 0 ? 'success' : 'empty';
});

function handleCreateItem(payload) {
  const added = addItem(payload.title, payload.status, payload.priority);
  if (added) {
    manualError.value = '';
    currentUiState.value = 'success';
  }
}

function handleUiStateChange(stateName) {
  currentUiState.value = stateName;
  if (stateName === 'error') {
    const errEntry = uiStates.value.find((entry) => entry.state === 'error');
    manualError.value = errEntry && errEntry.message ? errEntry.message : 'Test error';
  } else {
    manualError.value = '';
  }
}

function loadBrokenItems() {
  loadItems(brokenItems);
  manualError.value = '';
  currentUiState.value = items.value.length > 0 ? 'success' : 'empty';
}

function restoreDefaultItems() {
  loadItems(defaultItems);
  manualError.value = '';
  currentUiState.value = items.value.length > 0 ? 'success' : 'empty';
}

function resetToNormalState() {
  manualError.value = '';
  if (items.value.length === 0) {
    loadItems(defaultItems);
  }
  currentUiState.value = items.value.length > 0 ? 'success' : 'empty';
}

function measurePerformance() {
  const filterCase = performanceCasesData.find((c) => c.case === 'filter_1000') || { items: 1000 };
  const switchCase = performanceCasesData.find((c) => c.case === 'rapid_filter_switch') || { switches: 50 };
  const res = runFilterBenchmark(filterCase.items, switchCase.switches);
  benchmarkResult.value = `filter_1000 (${res.switches} переключений): ${res.durationMs} мс, последний результат: ${res.lastCount}`;
}
</script>

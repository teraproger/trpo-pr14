<template>
  <div class="filter-panel">
    <div class="filter-buttons">
      <button
        v-for="filter in filters"
        :key="filter.id"
        type="button"
        :class="['filter-btn', { active: activeFilter === filter.id }]"
        @click="emit('update-filter', filter.id)"
      >
        {{ filter.title }}
      </button>
    </div>

    <div class="state-switcher">
      <label for="ui-state-select">Состояние экрана: </label>
      <select
        id="ui-state-select"
        :value="currentUiState"
        @change="emit('change-ui-state', $event.target.value)"
      >
        <option
          v-for="st in uiStates"
          :key="st.state"
          :value="st.state"
        >
          {{ st.state }}
        </option>
      </select>
    </div>
  </div>
</template>

<script setup>
defineProps({
  filters: {
    type: Array,
    required: true,
  },
  activeFilter: {
    type: String,
    required: true,
  },
  uiStates: {
    type: Array,
    required: true,
  },
  currentUiState: {
    type: String,
    required: true,
  },
});

const emit = defineEmits(['update-filter', 'change-ui-state']);
</script>

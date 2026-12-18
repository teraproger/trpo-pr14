<template>
  <article class="item-card">
    <div class="item-header">
      <h3>{{ item.title }}</h3>
      <span class="item-id">#{{ item.id }}</span>
    </div>

    <p class="item-meta">
      <strong>Статус:</strong> {{ statusLabel }}
    </p>
    <p class="item-meta">
      <strong>Приоритет:</strong> {{ item.priority }}
    </p>

    <div class="item-actions">
      <button
        type="button"
        class="btn-secondary"
        @click="emit('toggle-status', item.id)"
      >
        Сменить статус
      </button>
      <button
        type="button"
        class="btn-danger"
        @click="emit('remove-item', item.id)"
      >
        Удалить
      </button>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['toggle-status', 'remove-item']);

const statusLabel = computed(() => {
  const labels = {
    new: 'Новая',
    doing: 'В работе',
    done: 'Готово',
  };
  return labels[props.item.status] || 'Новая';
});
</script>

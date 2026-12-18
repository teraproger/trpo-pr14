<template>
  <div v-if="items.length > 0" class="items-grid">
    <ItemCard
      v-for="item in items"
      :key="item.id"
      :item="item"
      @toggle-status="emit('toggle-status', $event)"
      @remove-item="emit('remove-item', $event)"
    />
  </div>
  <div v-else class="state-box empty-state">
    <p>По выбранному фильтру записей нет.</p>
  </div>
</template>

<script setup>
import ItemCard from './ItemCard.vue';

defineProps({
  items: {
    type: Array,
    required: true,
  },
});

const emit = defineEmits(['toggle-status', 'remove-item']);
</script>

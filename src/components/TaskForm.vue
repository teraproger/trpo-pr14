<template>
  <form class="create-form" @submit.prevent="handleSubmit">
    <div class="form-row">
      <label for="task-title">Название задачи *</label>
      <input
        id="task-title"
        v-model="title"
        type="text"
        placeholder="Например: Проверить broken_items.json"
      />
      <span v-if="titleError" class="error-text">{{ titleError }}</span>
    </div>

    <div class="form-row-inline">
      <div>
        <label for="task-status">Статус</label>
        <select id="task-status" v-model="status">
          <option value="new">Новые</option>
          <option value="doing">В работе</option>
          <option value="done">Готово</option>
        </select>
      </div>

      <div>
        <label for="task-priority">Приоритет</label>
        <select id="task-priority" v-model.number="priority">
          <option :value="1">1 (Низкий)</option>
          <option :value="2">2 (Средний)</option>
          <option :value="3">3 (Высокий)</option>
        </select>
      </div>
    </div>

    <button type="submit" class="btn-primary">Добавить задачу</button>
  </form>
</template>

<script setup>
import { ref } from 'vue';

const emit = defineEmits(['create-item']);

const title = ref('');
const status = ref('new');
const priority = ref(1);
const titleError = ref('');

function handleSubmit() {
  const cleanTitle = title.value.trim();
  if (!cleanTitle) {
    titleError.value = 'Поле «Название задачи» обязательно для заполнения.';
    return;
  }

  titleError.value = '';
  emit('create-item', {
    title: cleanTitle,
    status: status.value,
    priority: priority.value,
  });

  title.value = '';
  status.value = 'new';
  priority.value = 1;
}
</script>

<script setup>
import { computed, ref } from 'vue';
import ConfirmModal from './ConfirmModal.vue';

const props = defineProps({
  order: { type: Object, required: true },
  busy:  { type: Boolean, default: false },
});
const emit = defineEmits(['change']);

const confirming = ref(false);

const actions = computed(() => {
  switch (props.order.status) {
    case 'Pending':
      return [{ label: 'Start', to: 'In Progress', variant: 'primary' }];
    case 'In Progress':
      return [
        { label: 'Pause',    to: 'Pending',   variant: 'ghost' },
        { label: 'Complete', to: 'Completed', variant: 'success', requiresConfirm: true },
      ];
    default:
      return [];
  }
});

function handleClick(action) {
  if (action.requiresConfirm) {
    confirming.value = true;
  } else {
    emit('change', action.to);
  }
}

function onConfirm() {
  confirming.value = false;
  emit('change', 'Completed');
}
</script>

<template>
  <div class="actions">
    <button
      v-for="a in actions"
      :key="a.to"
      type="button"
      :disabled="busy"
      :class="`action-btn action-btn--${a.variant}`"
      :aria-label="`Mark order ${order.id} (${order.productName}) as ${a.to}`"
      @click="handleClick(a)"
    >
      {{ a.label }}
    </button>
    <span v-if="!actions.length" class="muted">—</span>
  </div>

  <ConfirmModal
    v-if="confirming"
    title="Complete this order?"
    :message="`Order #${order.id} — ${order.productName} will be marked as Completed. This cannot be undone.`"
    confirm-label="Yes, complete"
    danger
    @confirm="onConfirm"
    @cancel="confirming = false"
  />
</template>

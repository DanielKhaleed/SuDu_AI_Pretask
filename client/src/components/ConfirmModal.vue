<script setup>
import { onMounted, onUnmounted, ref } from 'vue';

const props = defineProps({
  title:   { type: String, required: true },
  message: { type: String, required: true },
  confirmLabel: { type: String, default: 'Confirm' },
  cancelLabel:  { type: String, default: 'Cancel' },
  danger:  { type: Boolean, default: false },
});
const emit = defineEmits(['confirm', 'cancel']);

const confirmBtn = ref(null);
onMounted(() => confirmBtn.value?.focus());

function onKey(e) {
  if (e.key === 'Escape') emit('cancel');
}
onMounted(() => window.addEventListener('keydown', onKey));
onUnmounted(() => window.removeEventListener('keydown', onKey));
</script>

<template>
  <Teleport to="body">
    <div class="modal-backdrop" @click.self="emit('cancel')">
      <div
        class="modal"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="'modal-title'"
        :aria-describedby="'modal-desc'"
      >
        <h3 id="modal-title" class="modal__title">{{ title }}</h3>
        <p id="modal-desc" class="modal__message">{{ message }}</p>
        <div class="modal__actions">
          <button type="button" class="btn-ghost" @click="emit('cancel')">{{ cancelLabel }}</button>
          <button
            ref="confirmBtn"
            type="button"
            :class="danger ? 'btn-danger' : 'btn-primary'"
            @click="emit('confirm')"
          >
            {{ confirmLabel }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { reactive, ref } from 'vue';

const emit = defineEmits(['submit']);
defineProps({ submitting: { type: Boolean, default: false } });

const today = new Date().toISOString().slice(0, 10);
const blank = () => ({ productName: '', quantity: null, dueDate: '' });
const form = reactive(blank());
const errors = ref({});

function validate() {
  const e = {};
  if (!form.productName.trim()) e.productName = 'Product name is required.';
  if (!Number.isInteger(form.quantity) || form.quantity <= 0)
    e.quantity = 'Quantity must be a whole number greater than 0.';
  if (!form.dueDate) e.dueDate = 'Due date is required.';
  else if (form.dueDate < today) e.dueDate = 'Due date cannot be in the past.';
  errors.value = e;
  return Object.keys(e).length === 0;
}

/** Parent calls this with server-side field errors, or with none on success. */
function reset() {
  Object.assign(form, blank());
  errors.value = {};
}
function setServerErrors(details = {}) {
  errors.value = Object.fromEntries(
    Object.entries(details).map(([k, msgs]) => [k, Array.isArray(msgs) ? msgs[0] : msgs])
  );
}
defineExpose({ reset, setServerErrors });

function onSubmit() {
  if (!validate()) return;
  emit('submit', { productName: form.productName.trim(), quantity: form.quantity, dueDate: form.dueDate });
}
</script>

<template>
  <form class="order-form" novalidate aria-labelledby="new-order-heading" @submit.prevent="onSubmit">
    <h2 id="new-order-heading">New production order</h2>

    <div class="field">
      <label for="productName">Product name</label>
      <input
        id="productName"
        v-model="form.productName"
        type="text"
        maxlength="200"
        required
        :aria-invalid="!!errors.productName"
        :aria-describedby="errors.productName ? 'productName-error' : undefined"
      />
      <p v-if="errors.productName" id="productName-error" class="field-error">{{ errors.productName }}</p>
    </div>

    <div class="field">
      <label for="quantity">Quantity</label>
      <input
        id="quantity"
        v-model.number="form.quantity"
        type="number"
        min="1"
        step="1"
        inputmode="numeric"
        required
        :aria-invalid="!!errors.quantity"
        :aria-describedby="errors.quantity ? 'quantity-error' : undefined"
      />
      <p v-if="errors.quantity" id="quantity-error" class="field-error">{{ errors.quantity }}</p>
    </div>

    <div class="field">
      <label for="dueDate">Due date</label>
      <input
        id="dueDate"
        v-model="form.dueDate"
        type="date"
        :min="today"
        required
        :aria-invalid="!!errors.dueDate"
        :aria-describedby="errors.dueDate ? 'dueDate-error' : undefined"
      />
      <p v-if="errors.dueDate" id="dueDate-error" class="field-error">{{ errors.dueDate }}</p>
    </div>

    <button type="submit" :disabled="submitting">
      {{ submitting ? 'Creating…' : 'Create order' }}
    </button>
  </form>
</template>

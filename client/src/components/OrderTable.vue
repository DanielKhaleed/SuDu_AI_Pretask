<script setup>
import StatusActions from './StatusActions.vue';

defineProps({
  orders: { type: Array, required: true },
  busyId: { type: Number, default: null },
});
const emit = defineEmits(['status-change']);

const statusClass = (s) => `badge badge--${s.toLowerCase().replace(/\s+/g, '-')}`;

function priorityClass(score) {
  if (score >= 65) return 'priority-badge priority-badge--high';
  if (score >= 35) return 'priority-badge priority-badge--medium';
  return 'priority-badge priority-badge--low';
}
function priorityLabel(score) {
  if (score >= 65) return 'High';
  if (score >= 35) return 'Medium';
  return 'Low';
}
</script>

<template>
  <!-- Empty state -->
  <div v-if="!orders.length" class="empty-state">
    <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="20" width="60" height="48" rx="4" stroke="currentColor" stroke-width="2.5"/>
      <path d="M10 32h60" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3"/>
      <rect x="20" y="42" width="20" height="3" rx="1.5" fill="currentColor" opacity=".4"/>
      <rect x="20" y="52" width="30" height="3" rx="1.5" fill="currentColor" opacity=".3"/>
      <rect x="20" y="62" width="14" height="3" rx="1.5" fill="currentColor" opacity=".2"/>
      <circle cx="58" cy="20" r="12" fill="#f6f7f9" stroke="currentColor" stroke-width="2.5"/>
      <path d="M58 14v7M58 23v1" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
    </svg>
    <p>No production orders found.</p>
    <p class="empty-state__hint">Create your first order using the form on the left.</p>
  </div>

  <table v-else class="orders-table">
    <caption class="sr-only">Production orders</caption>
    <thead>
      <tr>
        <th scope="col">Order ID</th>
        <th scope="col">Product Name</th>
        <th scope="col">Quantity</th>
        <th scope="col">Status</th>
        <th scope="col">Due Date</th>
        <th scope="col">Priority</th>
        <th scope="col">Actions</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="o in orders" :key="o.id">
        <td data-label="Order ID"><span class="order-id">#{{ o.id }}</span></td>
        <td data-label="Product Name">{{ o.productName }}</td>
        <td data-label="Quantity">{{ o.quantity.toLocaleString() }}</td>
        <td data-label="Status"><span :class="statusClass(o.status)">{{ o.status }}</span></td>
        <td data-label="Due Date"><time :datetime="o.dueDate">{{ o.dueDate }}</time></td>
        <td data-label="Priority">
          <span :class="priorityClass(o.priorityScore)" :title="`Score: ${o.priorityScore}/100`">
            {{ priorityLabel(o.priorityScore) }}
            <span class="priority-badge__score">{{ o.priorityScore }}</span>
          </span>
        </td>
        <td data-label="Actions">
          <StatusActions
            :order="o"
            :busy="busyId === o.id"
            @change="(status) => emit('status-change', { id: o.id, status })"
          />
        </td>
      </tr>
    </tbody>
  </table>
</template>

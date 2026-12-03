<script setup>
import { onMounted, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useOrdersStore, ORDER_STATUSES } from './stores/orders';
import { useToastStore } from './stores/toast';
import { useAuthStore } from './stores/auth';
import AppHeader from './components/AppHeader.vue';
import OrderForm from './components/OrderForm.vue';
import OrderTable from './components/OrderTable.vue';
import SkeletonRows from './components/SkeletonRows.vue';
import ToastContainer from './components/ToastContainer.vue';
import LoginForm from './components/LoginForm.vue';

const auth = useAuthStore();
const { isAuthenticated } = storeToRefs(auth);

const store = useOrdersStore();
const toast = useToastStore();
const { orders, pagination, statusFilter, loading, error, hasNextPage, hasPrevPage } = storeToRefs(store);

const formRef = ref(null);
const submitting = ref(false);
const busyId = ref(null);

onMounted(() => {
  if (isAuthenticated.value) store.fetchOrders();
  window.addEventListener('auth:unauthorized', () => auth.logout());
});
watch(isAuthenticated, (val) => { if (val) store.fetchOrders(); });

async function handleCreate(input) {
  submitting.value = true;
  try {
    const order = await store.createOrder(input);
    formRef.value.reset();
    toast.success(`Order #${order.id} "${order.productName}" created.`);
  } catch (e) {
    formRef.value.setServerErrors(e.details);
    toast.error(`Could not create order: ${e.message}`);
  } finally {
    submitting.value = false;
  }
}

async function handleStatusChange({ id, status }) {
  busyId.value = id;
  try {
    const order = await store.updateStatus(id, status);
    toast.success(`Order #${id} "${order.productName}" is now ${status}.`);
  } catch (e) {
    toast.error(`Could not update order #${id}: ${e.message}`);
  } finally {
    busyId.value = null;
  }
}
</script>

<template>
  <LoginForm v-if="!isAuthenticated" />

  <template v-else>
  <a class="skip-link" href="#orders-heading">Skip to orders</a>
  <AppHeader @logout="auth.logout()" />

  <main class="layout">
    <OrderForm ref="formRef" :submitting="submitting" @submit="handleCreate" />

    <section class="orders" aria-labelledby="orders-heading">
      <div class="orders__toolbar">
        <h2 id="orders-heading" tabindex="-1">Orders</h2>
        <label class="filter-label">
          Filter by status
          <select :value="statusFilter" @change="store.setStatusFilter($event.target.value)">
            <option value="">All</option>
            <option v-for="s in ORDER_STATUSES" :key="s" :value="s">{{ s }}</option>
          </select>
        </label>
      </div>

      <p v-if="error" role="alert" class="error-banner">⚠ Failed to load orders: {{ error }}</p>
      <SkeletonRows v-else-if="loading" :rows="5" />
      <OrderTable v-else :orders="orders" :busy-id="busyId" @status-change="handleStatusChange" />

      <nav v-if="!loading && orders.length" class="pager" aria-label="Order pages">
        <button type="button" :disabled="!hasPrevPage" @click="store.prevPage()">← Previous</button>
        <span class="pager__info">
          {{ pagination.total ? pagination.offset + 1 : 0 }}–{{
            Math.min(pagination.offset + pagination.limit, pagination.total)
          }}
          of {{ pagination.total }}
        </span>
        <button type="button" :disabled="!hasNextPage" @click="store.nextPage()">Next →</button>
      </nav>
    </section>
  </main>

  <ToastContainer />
  </template>
</template>

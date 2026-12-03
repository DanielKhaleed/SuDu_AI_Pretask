import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { ordersApi } from '../api/orders';

export const ORDER_STATUSES = ['Pending', 'In Progress', 'Completed'];

export const useOrdersStore = defineStore('orders', () => {
  const orders = ref([]);
  const pagination = ref({ limit: 20, offset: 0, total: 0 });
  const statusFilter = ref('');
  const loading = ref(false);
  const error = ref(null);

  const hasNextPage = computed(
    () => pagination.value.offset + pagination.value.limit < pagination.value.total
  );
  const hasPrevPage = computed(() => pagination.value.offset > 0);

  async function fetchOrders({ offset = pagination.value.offset } = {}) {
    loading.value = true;
    error.value = null;
    try {
      const res = await ordersApi.list({
        limit: pagination.value.limit,
        offset,
        status: statusFilter.value || undefined,
      });
      orders.value = res.data;
      pagination.value = res.pagination;
    } catch (e) {
      error.value = e.message;
    } finally {
      loading.value = false;
    }
  }

  async function createOrder(input) {
    const { data } = await ordersApi.create(input);
    await fetchOrders({ offset: 0 }); // re-fetch so sort order and totals stay correct
    return data;
  }

  async function updateStatus(id, status) {
    const { data } = await ordersApi.updateStatus(id, status);
    const i = orders.value.findIndex((o) => o.id === id);
    if (i !== -1) orders.value[i] = data;
    return data;
  }

  function setStatusFilter(status) {
    statusFilter.value = status;
    return fetchOrders({ offset: 0 });
  }

  const nextPage = () => fetchOrders({ offset: pagination.value.offset + pagination.value.limit });
  const prevPage = () =>
    fetchOrders({ offset: Math.max(0, pagination.value.offset - pagination.value.limit) });

  return {
    orders, pagination, statusFilter, loading, error,
    hasNextPage, hasPrevPage,
    fetchOrders, createOrder, updateStatus, setStatusFilter, nextPage, prevPage,
  };
});

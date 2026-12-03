<script setup>
defineProps({ rows: { type: Number, default: 5 } });
</script>

<template>
  <table class="orders-table" aria-busy="true" aria-label="Loading orders">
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
      <tr v-for="n in rows" :key="n" class="skeleton-row">
        <td><span class="skeleton" style="width:2.5rem"/></td>
        <td><span class="skeleton" style="width:9rem"/></td>
        <td><span class="skeleton" style="width:3rem"/></td>
        <td><span class="skeleton" style="width:5rem; border-radius:999px"/></td>
        <td><span class="skeleton" style="width:6rem"/></td>
        <td><span class="skeleton" style="width:4rem; border-radius:999px"/></td>
        <td><span class="skeleton" style="width:4rem"/></td>
      </tr>
    </tbody>
  </table>
</template>

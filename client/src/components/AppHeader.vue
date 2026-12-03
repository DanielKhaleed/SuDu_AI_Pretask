<script setup>
defineEmits(['logout']);
</script>

<template>
  <header class="app-header">
    <div class="app-header__brand">
      <img
        src="/sudu-logo.png"
        alt="SuDu.Ai"
        class="app-header__logo"
      />
    </div>
    <div class="app-header__meta">
      <span class="app-header__badge">Production Order Dashboard</span>
      <button class="btn-ghost app-header__logout" type="button" @click="$emit('logout')">Sign out</button>
    </div>
  </header>
</template>

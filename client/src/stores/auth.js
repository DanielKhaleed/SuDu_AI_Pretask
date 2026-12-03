import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

const BASE_URL = import.meta.env.VITE_API_URL ?? '';
const TOKEN_KEY = 'pod_token';

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem(TOKEN_KEY) ?? null);
  const isAuthenticated = computed(() => !!token.value);

  async function login(username, password) {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error?.message ?? 'Login failed');
    token.value = body.data.token;
    localStorage.setItem(TOKEN_KEY, token.value);
  }

  function logout() {
    token.value = null;
    localStorage.removeItem(TOKEN_KEY);
  }

  return { token, isAuthenticated, login, logout };
});

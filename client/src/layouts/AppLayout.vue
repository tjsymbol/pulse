<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true" />
        <h1 class="brand-name">Pulse</h1>
        <span class="brand-version">v{{ appVersion }}</span>
      </div>
      <nav class="nav">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="nav-link"
          active-class="is-active"
        >
          {{ item.label }}
        </RouterLink>
      </nav>
    </header>
    <main class="content">
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts">
const appVersion = __APP_VERSION__;

const navItems = [
  { to: '/', label: '监控' },
  { to: '/pm2', label: 'PM2' },
  { to: '/docker', label: 'Docker' },
];
</script>

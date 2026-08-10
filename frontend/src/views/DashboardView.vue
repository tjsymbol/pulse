<template>
  <section class="page">
    <header class="page-header">
      <div class="page-header-row">
        <div>
          <h2>系统监控</h2>
          <p v-if="overview">
            {{ overview.hostname }} · {{ overview.platform }} · 运行
            {{ formatUptime(overview.uptime) }}
          </p>
          <p v-else>实时查看 CPU、内存、磁盘与网络状态。</p>
        </div>
        <div class="status-chip" :data-state="status">
          {{ statusText }}
        </div>
      </div>
    </header>

    <p v-if="error" class="error-text">{{ error }}</p>

    <div class="metric-grid">
      <RouterLink class="metric-card" to="/metrics/cpu">
        <div class="metric-card-head">
          <h3>CPU</h3>
          <span>{{ formatPercent(overview?.cpu.usage ?? 0) }}</span>
        </div>
        <div class="bar"><i :style="{ width: `${clamp(overview?.cpu.usage ?? 0)}%` }" /></div>
        <p>{{ overview?.cpu.model || '—' }} · {{ overview?.cpu.cores ?? '-' }} 核</p>
      </RouterLink>

      <RouterLink class="metric-card" to="/metrics/memory">
        <div class="metric-card-head">
          <h3>内存</h3>
          <span>{{ formatPercent(overview?.memory.usagePercent ?? 0) }}</span>
        </div>
        <div class="bar"><i :style="{ width: `${clamp(overview?.memory.usagePercent ?? 0)}%` }" /></div>
        <p>
          {{ formatBytes(overview?.memory.used ?? 0) }} /
          {{ formatBytes(overview?.memory.total ?? 0) }}
        </p>
      </RouterLink>

      <RouterLink class="metric-card" to="/metrics/disk">
        <div class="metric-card-head">
          <h3>磁盘</h3>
          <span>{{ formatPercent(primaryDisk?.usagePercent ?? 0) }}</span>
        </div>
        <div class="bar"><i :style="{ width: `${clamp(primaryDisk?.usagePercent ?? 0)}%` }" /></div>
        <p>
          {{ primaryDisk?.mount || '—' }} ·
          {{ formatBytes(primaryDisk?.used ?? 0) }} /
          {{ formatBytes(primaryDisk?.total ?? 0) }}
        </p>
      </RouterLink>

      <RouterLink class="metric-card" to="/metrics/network">
        <div class="metric-card-head">
          <h3>网络</h3>
          <span>{{ primaryNet?.iface || '—' }}</span>
        </div>
        <p class="net-line">↓ {{ formatRate(totalRx) }} · ↑ {{ formatRate(totalTx) }}</p>
        <p>点击查看进程占用排行</p>
      </RouterLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { fetchOverview } from '@/api/metrics';
import type { SystemOverview } from '@/types/metrics';
import { formatBytes, formatPercent, formatRate, formatUptime } from '@/utils/format';

const overview = ref<SystemOverview | null>(null);
const error = ref('');
const status = ref<'loading' | 'live' | 'error'>('loading');
let timer: ReturnType<typeof setInterval> | null = null;

const statusText = computed(() => {
  if (status.value === 'live') return '实时刷新中';
  if (status.value === 'error') return '采集失败';
  return '加载中';
});

const primaryDisk = computed(() => {
  const disks = overview.value?.disk || [];
  if (!disks.length) return null;
  return [...disks].sort((a, b) => b.total - a.total)[0];
});

const primaryNet = computed(() => overview.value?.network?.[0] || null);

const totalRx = computed(() =>
  (overview.value?.network || []).reduce((sum, n) => sum + n.rxSec, 0),
);
const totalTx = computed(() =>
  (overview.value?.network || []).reduce((sum, n) => sum + n.txSec, 0),
);

function clamp(value: number) {
  return Math.min(100, Math.max(0, value));
}

async function load() {
  try {
    overview.value = await fetchOverview();
    error.value = '';
    status.value = 'live';
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载失败';
    status.value = 'error';
  }
}

onMounted(() => {
  void load();
  timer = setInterval(() => void load(), 3000);
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
});
</script>

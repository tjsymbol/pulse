<template>
  <section class="page">
    <header class="page-header">
      <button class="back-link" type="button" @click="goBack">← 返回</button>
      <h2>进程详情</h2>
      <p>系统进程观测（只读），与 PM2 业务进程管理分开。</p>
    </header>

    <p v-if="error" class="error-text">{{ error }}</p>
    <p v-else-if="loading">加载中…</p>

    <div v-else-if="detail" class="detail-panel">
      <div class="detail-row"><span>名称</span><strong>{{ detail.name }}</strong></div>
      <div class="detail-row"><span>PID</span><strong>{{ detail.pid }}</strong></div>
      <div class="detail-row"><span>CPU</span><strong>{{ formatPercent(detail.cpu) }}</strong></div>
      <div class="detail-row">
        <span>内存</span>
        <strong>{{ formatPercent(detail.memoryPercent) }} ({{ formatBytes(detail.memory) }})</strong>
      </div>
      <div class="detail-row"><span>用户</span><strong>{{ detail.user || '-' }}</strong></div>
      <div class="detail-row"><span>启动时间</span><strong>{{ formatTime(detail.started) }}</strong></div>
      <div class="detail-row detail-cmd">
        <span>命令行</span>
        <strong>{{ detail.command || '-' }}</strong>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { fetchProcess } from '@/api/metrics';
import type { ProcessSummary } from '@/types/metrics';
import { formatBytes, formatPercent, formatTime } from '@/utils/format';

const route = useRoute();
const router = useRouter();

const detail = ref<ProcessSummary | null>(null);
const loading = ref(true);
const error = ref('');

async function load() {
  loading.value = true;
  error.value = '';
  detail.value = null;
  try {
    const pid = Number(route.params.pid);
    detail.value = await fetchProcess(pid);
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载失败';
  } finally {
    loading.value = false;
  }
}

function goBack() {
  if (window.history.length > 1) router.back();
  else void router.push('/');
}

onMounted(() => void load());
watch(() => route.params.pid, () => void load());
</script>

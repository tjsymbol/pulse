<template>
  <section class="page">
    <header class="page-header">
      <RouterLink class="back-link" to="/">← 返回监控</RouterLink>
      <h2>{{ title }}</h2>
      <p>{{ subtitle }}</p>
    </header>

    <p v-if="error" class="error-text">{{ error }}</p>

    <div class="table-panel">
      <table>
        <thead>
          <tr>
            <th>PID</th>
            <th>名称</th>
            <th>CPU</th>
            <th>内存</th>
            <th>用户</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td colspan="5">加载中…</td>
          </tr>
          <tr v-else-if="!list.length">
            <td colspan="5">暂无进程数据</td>
          </tr>
          <tr
            v-for="item in list"
            :key="item.pid"
            class="click-row"
            @click="goDetail(item.pid)"
          >
            <td>{{ item.pid }}</td>
            <td>{{ item.name }}</td>
            <td>{{ formatPercent(item.cpu) }}</td>
            <td>{{ formatPercent(item.memoryPercent) }} ({{ formatBytes(item.memory) }})</td>
            <td>{{ item.user || '-' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { fetchProcesses } from '@/api/metrics';
import type { MetricType, ProcessSummary } from '@/types/metrics';
import { formatBytes, formatPercent } from '@/utils/format';

const route = useRoute();
const router = useRouter();

const list = ref<ProcessSummary[]>([]);
const loading = ref(true);
const error = ref('');

const type = computed(() => String(route.params.type || 'cpu') as MetricType);

const title = computed(() => {
  const map: Record<string, string> = {
    cpu: 'CPU 占用进程',
    memory: '内存占用进程',
    disk: '磁盘相关进程',
    network: '网络相关进程',
  };
  return map[type.value] || '进程占用';
});

const subtitle = computed(() => {
  if (type.value === 'disk' || type.value === 'network') {
    return '当前按 CPU 占用排序展示系统进程（磁盘/网络细粒度归属后续增强）。点击进程查看详情。';
  }
  return '点击进程进入详情页。';
});

const sortBy = computed<'cpu' | 'memory'>(() =>
  type.value === 'memory' ? 'memory' : 'cpu',
);

async function load() {
  loading.value = true;
  error.value = '';
  try {
    const data = await fetchProcesses(sortBy.value, 50);
    list.value = data.list;
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载失败';
    list.value = [];
  } finally {
    loading.value = false;
  }
}

function goDetail(pid: number) {
  void router.push(`/processes/${pid}`);
}

onMounted(() => void load());
watch(type, () => void load());
</script>

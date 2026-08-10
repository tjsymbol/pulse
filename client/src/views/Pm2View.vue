<template>
  <section class="page">
    <header class="page-header">
      <div class="page-header-row">
        <div>
          <h2>PM2 业务进程</h2>
          <p>管理已纳入 PM2 的业务应用（查询 / 启停）。与系统进程监控分开。</p>
        </div>
        <div class="header-actions">
          <button class="btn" type="button" :disabled="!available || busy" @click="openStart">
            启动进程
          </button>
          <button class="btn btn-ghost" type="button" :disabled="busy" @click="load">刷新</button>
        </div>
      </div>
    </header>

    <div v-if="!available" class="empty-panel warn-panel">
      {{ unavailableMessage || 'PM2 不可用。请确认本机已安装并可连接 PM2。' }}
    </div>

    <p v-if="error" class="error-text">{{ error }}</p>

    <div v-if="available" class="table-panel">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>名称</th>
            <th>状态</th>
            <th>PID</th>
            <th>CPU</th>
            <th>内存</th>
            <th>重启次数</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td colspan="8">加载中…</td>
          </tr>
          <tr v-else-if="!list.length">
            <td colspan="8">暂无 PM2 进程，可点击「启动进程」添加业务应用</td>
          </tr>
          <tr v-for="item in list" :key="item.id">
            <td>{{ item.id }}</td>
            <td>
              <div>{{ item.name }}</div>
              <div class="muted mono">{{ item.script }}</div>
            </td>
            <td>
              <span class="status-tag" :data-status="item.status">{{ item.status }}</span>
            </td>
            <td>{{ item.pid || '-' }}</td>
            <td>{{ formatPercent(item.cpu) }}</td>
            <td>{{ formatBytes(item.memory) }}</td>
            <td>{{ item.restarts }}</td>
            <td class="actions">
              <button
                class="link-btn"
                type="button"
                :disabled="busy || item.status === 'stopped'"
                @click="onStop(item)"
              >
                停止
              </button>
              <button
                class="link-btn"
                type="button"
                :disabled="busy"
                @click="onRestart(item)"
              >
                重启
              </button>
              <button class="link-btn danger" type="button" :disabled="busy" @click="onDelete(item)">
                删除
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showStart" class="modal-mask" @click.self="showStart = false">
      <div class="modal">
        <h3>启动 PM2 进程</h3>
        <label>
          脚本路径
          <input v-model="form.script" type="text" placeholder="例如 C:\apps\api\server.js" />
        </label>
        <label>
          进程名称（可选）
          <input v-model="form.name" type="text" placeholder="my-app" />
        </label>
        <label>
          参数（可选）
          <input v-model="form.args" type="text" placeholder="--port 3001" />
        </label>
        <label>
          工作目录（可选）
          <input v-model="form.cwd" type="text" placeholder="C:\apps\api" />
        </label>
        <div class="modal-actions">
          <button class="btn btn-ghost" type="button" @click="showStart = false">取消</button>
          <button class="btn" type="button" :disabled="busy || !form.script.trim()" @click="onStart">
            确认启动
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, reactive, ref } from 'vue';
import {
  deletePm2Process,
  fetchPm2Processes,
  restartPm2Process,
  startPm2Process,
  stopPm2Process,
} from '@/api/pm2';
import type { Pm2ProcessInfo } from '@/types/pm2';
import { formatBytes, formatPercent } from '@/utils/format';

const list = ref<Pm2ProcessInfo[]>([]);
const loading = ref(true);
const busy = ref(false);
const available = ref(true);
const unavailableMessage = ref('');
const error = ref('');
const showStart = ref(false);
const form = reactive({
  script: '',
  name: '',
  args: '',
  cwd: '',
});

let timer: ReturnType<typeof setInterval> | null = null;

async function load() {
  loading.value = true;
  error.value = '';
  try {
    const data = await fetchPm2Processes();
    list.value = data.list;
    available.value = true;
    unavailableMessage.value = '';
  } catch (err) {
    const code = (err as { code?: number }).code;
    if (code === 10002) {
      available.value = false;
      unavailableMessage.value = err instanceof Error ? err.message : 'PM2 不可用';
      list.value = [];
    } else {
      error.value = err instanceof Error ? err.message : '加载失败';
    }
  } finally {
    loading.value = false;
  }
}

function openStart() {
  form.script = '';
  form.name = '';
  form.args = '';
  form.cwd = '';
  showStart.value = true;
}

async function onStart() {
  busy.value = true;
  error.value = '';
  try {
    await startPm2Process({
      script: form.script.trim(),
      name: form.name.trim() || undefined,
      args: form.args.trim() || undefined,
      cwd: form.cwd.trim() || undefined,
    });
    showStart.value = false;
    await load();
  } catch (err) {
    error.value = err instanceof Error ? err.message : '启动失败';
  } finally {
    busy.value = false;
  }
}

async function onStop(item: Pm2ProcessInfo) {
  if (!confirm(`确认停止「${item.name}」？`)) return;
  busy.value = true;
  try {
    await stopPm2Process(item.id);
    await load();
  } catch (err) {
    error.value = err instanceof Error ? err.message : '停止失败';
  } finally {
    busy.value = false;
  }
}

async function onRestart(item: Pm2ProcessInfo) {
  if (!confirm(`确认重启「${item.name}」？`)) return;
  busy.value = true;
  try {
    await restartPm2Process(item.id);
    await load();
  } catch (err) {
    error.value = err instanceof Error ? err.message : '重启失败';
  } finally {
    busy.value = false;
  }
}

async function onDelete(item: Pm2ProcessInfo) {
  if (!confirm(`确认从 PM2 删除「${item.name}」？`)) return;
  busy.value = true;
  try {
    await deletePm2Process(item.id);
    await load();
  } catch (err) {
    error.value = err instanceof Error ? err.message : '删除失败';
  } finally {
    busy.value = false;
  }
}

onMounted(() => {
  void load();
  timer = setInterval(() => {
    if (!showStart.value) void load();
  }, 5000);
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
});
</script>

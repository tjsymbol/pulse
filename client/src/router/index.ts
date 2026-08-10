import { createRouter, createWebHistory } from 'vue-router';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: () => import('@/views/DashboardView.vue'),
      meta: { title: '监控' },
    },
    {
      path: '/metrics/:type',
      name: 'metric-detail',
      component: () => import('@/views/MetricDetailView.vue'),
      meta: { title: '指标详情' },
    },
    {
      path: '/processes/:pid',
      name: 'process-detail',
      component: () => import('@/views/ProcessDetailView.vue'),
      meta: { title: '进程详情' },
    },
    {
      path: '/pm2',
      name: 'pm2',
      component: () => import('@/views/Pm2View.vue'),
      meta: { title: 'PM2' },
    },
    {
      path: '/docker',
      name: 'docker',
      component: () => import('@/views/DockerView.vue'),
      meta: { title: 'Docker' },
    },
  ],
});

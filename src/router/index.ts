import { createRouter, createWebHistory } from 'vue-router'
import AdminLayout from '../views/AdminLayout.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: AdminLayout,
      children: [
        { path: '', redirect: '/dashboard' },
        { path: 'dashboard', name: 'dashboard', component: () => import('../views/DashboardView.vue') },
        { path: 'knowledge', name: 'knowledge', component: () => import('../views/KnowledgeView.vue') },
        { path: 'avatar', name: 'avatar', component: () => import('../views/AvatarConfigView.vue') },
        { path: 'outfits', name: 'outfits', component: () => import('../views/OutfitManageView.vue') },
        { path: 'feedback', name: 'feedback', component: () => import('../views/FeedbackReportView.vue') },
      ],
    },
  ],
})

export default router

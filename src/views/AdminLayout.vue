<script setup lang="ts">
import { ref, computed } from 'vue'
import { RouterView, useRouter, useRoute } from 'vue-router'
import {
  DashboardOutlined,
  DatabaseOutlined,
  UserOutlined,
  SkinOutlined,
  MessageOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons-vue'

const router = useRouter()
const route = useRoute()
const collapsed = ref(false)

const menuItems = [
  { key: 'dashboard', path: '/dashboard', icon: DashboardOutlined, label: '数据概览' },
  { key: 'knowledge', path: '/knowledge', icon: DatabaseOutlined, label: '知识库管理' },
  { key: 'avatar', path: '/avatar', icon: UserOutlined, label: '数字人配置' },
  { key: 'outfits', path: '/outfits', icon: SkinOutlined, label: '服装管理' },
  { key: 'feedback', path: '/feedback', icon: MessageOutlined, label: '反馈报告' },
]

const selectedKeys = computed(() => [route.path.replace('/', '') || 'dashboard'])

function onMenuClick({ key }: { key: string }) {
  const item = menuItems.find((m) => m.key === key)
  if (item) router.push(item.path)
}
</script>

<template>
  <a-layout style="min-height: 100vh;">
    <a-layout-sider v-model:collapsed="collapsed" collapsible :trigger="null">
      <div
        style="
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-weight: bold;
          font-size: 18px;
        "
      >
        <UserOutlined style="margin-right: 8px;" />
        <span v-if="!collapsed">灵山管理后台</span>
      </div>
      <a-menu
        theme="dark"
        mode="inline"
        :selected-keys="selectedKeys"
        @click="onMenuClick"
      >
        <a-menu-item v-for="item in menuItems" :key="item.key">
          <component :is="item.icon" />
          <span>{{ item.label }}</span>
        </a-menu-item>
      </a-menu>
    </a-layout-sider>

    <a-layout>
      <a-layout-header
        style="
          background: #fff;
          padding: 0 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        "
      >
        <a-button type="text" @click="collapsed = !collapsed">
          <MenuUnfoldOutlined v-if="collapsed" />
          <MenuFoldOutlined v-else />
        </a-button>
        <a-space>
          <a-avatar>
            <template #icon><UserOutlined /></template>
          </a-avatar>
          <span>管理员</span>
        </a-space>
      </a-layout-header>

      <a-layout-content style="margin: 24px; padding: 24px; background: #fff; border-radius: 8px;">
        <RouterView />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

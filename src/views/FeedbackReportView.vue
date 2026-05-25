<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { message } from 'ant-design-vue'
import { StarFilled, StarOutlined, MessageOutlined } from '@ant-design/icons-vue'
import { useAdminStore } from '../stores/useAdminStore'
import type { FeedbackItem } from '../types'

const store = useAdminStore()
const loading = ref(false)
const statusFilter = ref<string | undefined>(undefined)

const statusMap: Record<string, { label: string; color: string }> = {
  pending: { label: '待处理', color: 'orange' },
  processing: { label: '处理中', color: 'blue' },
  resolved: { label: '已解决', color: 'green' },
}

const typeMap: Record<string, string> = {
  service: '服务体验',
  route: '路线建议',
  knowledge: '知识准确性',
  bug: '问题反馈',
  suggestion: '功能建议',
}

const avgRating = computed(() => {
  if (!store.feedbacks.length) return 0
  const total = store.feedbacks.reduce((sum, item) => sum + item.rating, 0)
  return Number((total / store.feedbacks.length).toFixed(1))
})

const pendingCount = computed(() => store.feedbacks.filter((f) => f.status === 'pending').length)

const columns = [
  { title: '用户', dataIndex: 'user', width: 150 },
  { title: '评分', dataIndex: 'rating', width: 130 },
  { title: '类型', dataIndex: 'category', width: 120 },
  { title: '内容', dataIndex: 'content', ellipsis: true },
  { title: '情感', dataIndex: 'sentiment', width: 90 },
  { title: '日期', dataIndex: 'createdAt', width: 180 },
  { title: '状态', dataIndex: 'status', width: 120 },
  { title: '操作', key: 'action', width: 150 },
]

async function loadData() {
  loading.value = true
  try {
    await store.loadFeedbacks(statusFilter.value)
  } finally {
    loading.value = false
  }
}

async function changeStatus(record: FeedbackItem, status: FeedbackItem['status']) {
  try {
    await store.updateFeedbackStatus(record.id, status)
    message.success('反馈状态已更新')
  } catch {
    message.error('状态更新失败')
  }
}

onMounted(loadData)
</script>

<template>
  <div>
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
      <a-typography-title :level="3" style="margin: 0;">游客感受度报告</a-typography-title>
      <a-space>
        <a-select v-model:value="statusFilter" allow-clear placeholder="全部状态" style="width: 140px;" @change="loadData">
          <a-select-option value="pending">待处理</a-select-option>
          <a-select-option value="processing">处理中</a-select-option>
          <a-select-option value="resolved">已解决</a-select-option>
        </a-select>
        <a-button @click="loadData">刷新</a-button>
      </a-space>
    </div>

    <a-row :gutter="[16, 16]" style="margin-bottom: 24px;">
      <a-col :xs="24" :sm="8">
        <a-card>
          <a-statistic title="平均评分" :value="avgRating">
            <template #prefix><StarFilled style="color: #faad14;" /></template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card>
          <a-statistic title="总反馈数" :value="store.feedbacks.length">
            <template #prefix><MessageOutlined /></template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card>
          <a-statistic title="待处理" :value="pendingCount">
            <template #prefix><StarOutlined style="color: #faad14;" /></template>
          </a-statistic>
        </a-card>
      </a-col>
    </a-row>

    <a-table
      :columns="columns"
      :data-source="store.feedbacks"
      :row-key="(r: FeedbackItem) => r.id"
      :pagination="{ pageSize: 10 }"
      :loading="loading"
      size="middle"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.dataIndex === 'rating'">
          <span v-for="i in 5" :key="i">
            <StarFilled v-if="i <= record.rating" style="color: #faad14;" />
            <StarOutlined v-else style="color: #d9d9d9;" />
          </span>
        </template>
        <template v-else-if="column.dataIndex === 'category'">
          <a-tag>{{ typeMap[record.category] || record.category }}</a-tag>
        </template>
        <template v-else-if="column.dataIndex === 'sentiment'">
          <a-tag :color="record.sentiment === 'positive' ? 'green' : record.sentiment === 'negative' ? 'red' : 'default'">
            {{ record.sentiment === 'positive' ? '积极' : record.sentiment === 'negative' ? '需关注' : '中性' }}
          </a-tag>
        </template>
        <template v-else-if="column.dataIndex === 'status'">
          <a-tag :color="statusMap[record.status]?.color">
            {{ statusMap[record.status]?.label }}
          </a-tag>
        </template>
        <template v-else-if="column.key === 'action'">
          <a-space>
            <a-button size="small" :disabled="record.status === 'processing'" @click="changeStatus(record, 'processing')">处理</a-button>
            <a-button size="small" type="primary" :disabled="record.status === 'resolved'" @click="changeStatus(record, 'resolved')">完成</a-button>
          </a-space>
        </template>
      </template>
    </a-table>
  </div>
</template>

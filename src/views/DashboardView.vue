<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { EChartsOption } from 'echarts'
import {
  UserOutlined,
  MessageOutlined,
  EyeOutlined,
  LikeOutlined,
} from '@ant-design/icons-vue'
import EChart from '../components/EChart.vue'
import { useAdminStore } from '../stores/useAdminStore'

const store = useAdminStore()

const stats = ref([
  { title: '资料样本服务人次', value: '0', trend: '', icon: EyeOutlined },
  { title: '平均停留时长', value: '0h', trend: '', icon: UserOutlined },
  { title: '平均满意度', value: '0', trend: '', icon: LikeOutlined },
  { title: '知识库景点数', value: '0', trend: '', icon: MessageOutlined },
])

const visitorChartOption = ref<EChartsOption>({
  tooltip: { trigger: 'axis' },
  xAxis: {
    type: 'category',
    data: [],
  },
  yAxis: { type: 'value' },
  series: [
    {
      name: '访客数',
      type: 'line',
      smooth: true,
      data: [],
      itemStyle: { color: '#328f62' },
    },
  ],
})

const hotSpotsChartOption = ref<EChartsOption>({
  tooltip: { trigger: 'item' },
  series: [
    {
      type: 'pie',
      radius: ['40%', '70%'],
      data: [],
    },
  ],
})

const hotQuestions = ref<string[]>([])
const interestChartOption = ref<EChartsOption>({ tooltip: { trigger: 'item' }, series: [] })
const costChartOption = ref<EChartsOption>({ tooltip: { trigger: 'axis' }, xAxis: { type: 'category', data: [] }, yAxis: { type: 'value' }, series: [] })

onMounted(async () => {
  await store.loadDashboard()
  const d = store.dashboard
  if (!d) return

  stats.value = [
    { title: d.metrics[0]?.label || '累计服务人次', value: d.metrics[0]?.value || '0', trend: d.metrics[0]?.trend || '', icon: EyeOutlined },
    { title: d.metrics[1]?.label || '智能问答量', value: d.metrics[1]?.value || '0', trend: d.metrics[1]?.trend || '', icon: UserOutlined },
    { title: '平均满意度', value: d.metrics[2]?.value || '0', trend: d.metrics[2]?.trend || '', icon: LikeOutlined },
    { title: '知识库景点数', value: d.metrics[3]?.value || '0', trend: d.metrics[3]?.trend || '', icon: MessageOutlined },
  ]

  visitorChartOption.value = {
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: d.satisfactionTrend.map((t) => t.month),
    },
    yAxis: { type: 'value' },
    series: [
      {
        name: '满意度',
        type: 'line',
        smooth: true,
        data: d.satisfactionTrend.map((t) => t.satisfaction),
        itemStyle: { color: '#328f62' },
      },
      {
        name: '访客数',
        type: 'line',
        smooth: true,
        data: d.satisfactionTrend.map((t) => t.visitors),
        itemStyle: { color: '#54b8bd' },
      },
    ],
  }

  hotSpotsChartOption.value = {
    tooltip: { trigger: 'item' },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        data: d.hotSpots.map((s) => ({ value: s.count, name: s.name })),
      },
    ],
  }

  hotQuestions.value = (d as any).hotQuestions?.map((q: any) => q.question) || d.suggestions || []

  interestChartOption.value = {
    tooltip: { trigger: 'item' },
    series: [
      {
        type: 'pie',
        radius: ['42%', '70%'],
        data: (d.interestDistribution || d.focusPoints || []).map((s) => ({ value: s.value, name: s.name })),
      },
    ],
  }

  costChartOption.value = {
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: d.costBreakdown.map((s) => s.name) },
    yAxis: { type: 'value' },
    series: [
      {
        name: '人均消费',
        type: 'bar',
        data: d.costBreakdown.map((s) => s.value),
        itemStyle: { color: '#d79f4b' },
      },
    ],
  }
})
</script>

<template>
  <div>
    <a-typography-title :level="3" style="margin-bottom: 24px;">数据概览</a-typography-title>

    <a-row :gutter="[16, 16]">
      <a-col :xs="24" :sm="12" :lg="6" v-for="(stat, index) in stats" :key="index">
        <a-card>
          <a-statistic>
            <template #title>
              <div style="display: flex; align-items: center; gap: 8px;">
                <component :is="stat.icon" />
                <span>{{ stat.title }}</span>
              </div>
            </template>
            <template #value>{{ stat.value }}</template>
          </a-statistic>
          <span style="font-size: 12px; color: #999;">{{ stat.trend }}</span>
        </a-card>
      </a-col>
    </a-row>

    <a-row :gutter="[16, 16]" style="margin-top: 16px;">
      <a-col :xs="24" :lg="14">
        <a-card title="趋势数据">
          <EChart :option="visitorChartOption" height="350px" />
        </a-card>
      </a-col>
      <a-col :xs="24" :lg="10">
        <a-card title="热门景点">
          <EChart :option="hotSpotsChartOption" height="350px" />
        </a-card>
      </a-col>
    </a-row>

    <a-row :gutter="[16, 16]" style="margin-top: 16px;">
      <a-col :xs="24" :lg="8">
        <a-card title="游客兴趣分布">
          <EChart :option="interestChartOption" height="260px" />
        </a-card>
      </a-col>
      <a-col :xs="24" :lg="8">
        <a-card title="消费结构">
          <EChart :option="costChartOption" height="260px" />
        </a-card>
      </a-col>
      <a-col :xs="24" :lg="8">
        <a-card title="反馈处理概览">
          <a-statistic title="总反馈" :value="store.dashboard?.feedbackSummary?.total || 0" />
          <a-row :gutter="8" style="margin-top: 12px;">
            <a-col :span="8"><a-statistic title="待处理" :value="store.dashboard?.feedbackSummary?.pending || 0" /></a-col>
            <a-col :span="8"><a-statistic title="处理中" :value="store.dashboard?.feedbackSummary?.processing || 0" /></a-col>
            <a-col :span="8"><a-statistic title="低评分" :value="store.dashboard?.feedbackSummary?.lowRating || 0" /></a-col>
          </a-row>
        </a-card>
      </a-col>
    </a-row>

    <a-row :gutter="[16, 16]" style="margin-top: 16px;">
      <a-col :xs="24" :lg="12">
        <a-card title="热门问题 / 建议">
          <ul style="padding-left: 20px;">
            <li v-for="(q, i) in hotQuestions" :key="i" style="margin-bottom: 8px; color: #666;">{{ q }}</li>
          </ul>
        </a-card>
      </a-col>
      <a-col :xs="24" :lg="12">
        <a-card title="情感分析">
          <EChart :option="{
            tooltip: { trigger: 'item' },
            series: [{ type: 'pie', radius: '70%', data: store.dashboard?.sentiment?.map((s: any) => ({ value: s.value, name: s.name })) || [] }],
          }" height="250px" />
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

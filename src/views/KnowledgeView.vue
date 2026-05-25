<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons-vue'
import type { Spot } from '../types'
import { useAdminStore } from '../stores/useAdminStore'
import adminApi from '../api'

const store = useAdminStore()
const searchQuery = ref('')
const selectedArea = ref<string | undefined>(undefined)
const modalVisible = ref(false)
const editingSpot = ref<Spot | null>(null)
const formData = ref<Spot>({
  id: '', scenicArea: '', name: '', position: '', parameters: '',
  coreFunction: '', culture: '', detail: '', highlights: '',
  opening: '', notes: '', tags: [],
})

const areas = computed(() => {
  const set = new Set(store.spots.map((s) => s.scenicArea).filter(Boolean))
  return Array.from(set)
})

const filteredSpots = computed(() => {
  let spots = store.spots
  if (selectedArea.value) {
    spots = spots.filter((s) => s.scenicArea === selectedArea.value)
  }
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    spots = spots.filter((s) =>
      s.name.toLowerCase().includes(q) ||
      s.id.toLowerCase().includes(q) ||
      (s.detail || '').toLowerCase().includes(q)
    )
  }
  return spots
})

const columns = [
  { title: '编号', dataIndex: 'id', key: 'id', width: 100 },
  { title: '景点名称', dataIndex: 'name', key: 'name', width: 180 },
  { title: '所属景区', dataIndex: 'scenicArea', key: 'scenicArea', width: 120 },
  { title: '亮点', dataIndex: 'highlights', key: 'highlights', ellipsis: true },
  {
    title: '操作', key: 'action', width: 140,
  },
]

onMounted(async () => {
  await store.loadSpots()
})

function openCreate() {
  editingSpot.value = null
  formData.value = {
    id: '', scenicArea: '', name: '', position: '', parameters: '',
    coreFunction: '', culture: '', detail: '', highlights: '',
    opening: '', notes: '', tags: [],
  }
  modalVisible.value = true
}

function openEdit(spot: Spot) {
  editingSpot.value = spot
  formData.value = { ...spot, tags: [...spot.tags] }
  modalVisible.value = true
}

async function handleSave() {
  try {
    if (editingSpot.value) {
      await adminApi.updateSpot(editingSpot.value.id, formData.value)
      message.success('景点已更新')
    } else {
      await adminApi.createSpot(formData.value)
      message.success('景点已创建')
    }
    modalVisible.value = false
    await store.loadSpots()
  } catch (e: any) {
    message.error(e?.response?.data?.detail || '操作失败')
  }
}

async function handleDelete(spot: Spot) {
  try {
    await adminApi.deleteSpot(spot.id)
    message.success('景点已删除')
    await store.loadSpots()
  } catch (e: any) {
    message.error(e?.response?.data?.detail || '删除失败')
  }
}
</script>

<template>
  <div>
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
      <a-typography-title :level="3" style="margin: 0;">知识库管理</a-typography-title>
      <a-button type="primary" @click="openCreate">
        <PlusOutlined />添加景点
      </a-button>
    </div>

    <a-row :gutter="16" style="margin-bottom: 16px;">
      <a-col :xs="24" :md="12" :lg="8">
        <a-input-search
          v-model:value="searchQuery"
          placeholder="搜索景点名称、编号..."
          allow-clear
        />
      </a-col>
      <a-col :xs="24" :md="12" :lg="6">
        <a-select
          v-model:value="selectedArea"
          placeholder="全部景区"
          allow-clear
          style="width: 100%;"
        >
          <a-select-option v-for="area in areas" :key="area" :value="area">
            {{ area }}
          </a-select-option>
        </a-select>
      </a-col>
    </a-row>

    <div style="margin-bottom: 12px; color: #666;">
      共 {{ store.spots.length }} 个景点，筛选结果 {{ filteredSpots.length }} 个
    </div>

    <a-table
      :columns="columns"
      :data-source="filteredSpots"
      :row-key="(r: Spot) => r.id"
      :pagination="{ pageSize: 10 }"
      size="middle"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'action'">
          <a-space>
            <a-button size="small" @click="openEdit(record)">
              <EditOutlined />
            </a-button>
            <a-popconfirm title="确定删除该景点？" @confirm="handleDelete(record)">
              <a-button size="small" danger>
                <DeleteOutlined />
              </a-button>
            </a-popconfirm>
          </a-space>
        </template>
      </template>
    </a-table>

    <a-modal
      v-model:open="modalVisible"
      :title="editingSpot ? '编辑景点' : '新增景点'"
      width="720px"
      @ok="handleSave"
    >
      <a-form layout="vertical">
        <a-row :gutter="16">
          <a-col :span="8">
            <a-form-item label="编号" required>
              <a-input v-model:value="formData.id" :disabled="!!editingSpot" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="景点名称" required>
              <a-input v-model:value="formData.name" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="所属景区">
              <a-input v-model:value="formData.scenicArea" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="位置">
              <a-input v-model:value="formData.position" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="参数">
              <a-input v-model:value="formData.parameters" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="核心功能">
              <a-textarea v-model:value="formData.coreFunction" :rows="2" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="文化内涵">
              <a-textarea v-model:value="formData.culture" :rows="2" />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="详细介绍">
              <a-textarea v-model:value="formData.detail" :rows="4" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="亮点">
              <a-textarea v-model:value="formData.highlights" :rows="2" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="开放时间">
              <a-input v-model:value="formData.opening" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="备注">
              <a-input v-model:value="formData.notes" />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="标签（逗号分隔）">
              <a-textarea
                :value="formData.tags.join(', ')"
                @change="(e: any) => formData.tags = e.target.value.split(',').map((t: string) => t.trim()).filter(Boolean)"
                :rows="1"
              />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-modal>
  </div>
</template>

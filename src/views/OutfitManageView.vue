<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { message } from 'ant-design-vue'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons-vue'
import { adminApi } from '../api'
import type { Outfit } from '../types'

const outfits = ref<Outfit[]>([])
const loading = ref(false)
const modalVisible = ref(false)
const modalTitle = ref('新增服装')
const isEdit = ref(false)
const editId = ref<number | null>(null)
const submitting = ref(false)

const form = reactive({
  name: '',
  description: '',
  sortOrder: 0,
  isActive: true,
})
const previewInput = ref<HTMLInputElement | null>(null)
const textureInput = ref<HTMLInputElement | null>(null)
let previewFile: File | null = null
let textureFile: File | null = null

const columns = [
  { title: '排序', dataIndex: 'sortOrder', key: 'sortOrder', width: 60 },
  { title: '预览', key: 'preview', width: 100 },
  { title: '名称', dataIndex: 'name', key: 'name' },
  { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
  { title: '状态', dataIndex: 'isActive', key: 'isActive', width: 80 },
  { title: '操作', key: 'action', width: 200 },
]

async function loadOutfits() {
  loading.value = true
  try {
    outfits.value = await adminApi.getOutfits(true)
  } finally {
    loading.value = false
  }
}

function openCreate() {
  isEdit.value = false
  editId.value = null
  modalTitle.value = '新增服装'
  form.name = ''
  form.description = ''
  form.sortOrder = 0
  form.isActive = true
  previewFile = null
  textureFile = null
  if (previewInput.value) previewInput.value.value = ''
  if (textureInput.value) textureInput.value.value = ''
  modalVisible.value = true
}

function openEdit(outfit: Outfit) {
  isEdit.value = true
  editId.value = outfit.id
  modalTitle.value = '编辑服装'
  form.name = outfit.name
  form.description = outfit.description
  form.sortOrder = outfit.sortOrder
  form.isActive = outfit.isActive
  previewFile = null
  textureFile = null
  if (previewInput.value) previewInput.value.value = ''
  if (textureInput.value) textureInput.value.value = ''
  modalVisible.value = true
}

function onPreviewChange(e: Event) {
  const target = e.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    previewFile = target.files[0]
  }
}

function onTextureChange(e: Event) {
  const target = e.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    textureFile = target.files[0]
  }
}

async function handleSubmit() {
  if (!form.name.trim()) {
    message.warning('请输入服装名称')
    return
  }
  if (!isEdit.value && !textureFile) {
    message.warning('请上传纹理文件（texture_01.png）')
    return
  }
  submitting.value = true
  try {
    const fd = new FormData()
    fd.append('name', form.name.trim())
    fd.append('description', form.description.trim())
    fd.append('sort_order', String(form.sortOrder))
    fd.append('is_active', String(form.isActive))
    if (previewFile) {
      fd.append('previewFile', previewFile)
    }
    if (textureFile) {
      fd.append('textureFile', textureFile)
    }
    if (isEdit.value && editId.value) {
      await adminApi.updateOutfit(editId.value, fd)
      message.success('服装已更新')
    } else {
      await adminApi.createOutfit(fd)
      message.success('服装已添加')
    }
    modalVisible.value = false
    await loadOutfits()
  } catch (e: any) {
    message.error(e?.response?.data?.detail || '操作失败')
  } finally {
    submitting.value = false
  }
}

async function handleDelete(outfit: Outfit) {
  try {
    await adminApi.deleteOutfit(outfit.id)
    message.success('已删除')
    await loadOutfits()
  } catch {
    message.error('删除失败')
  }
}

onMounted(() => {
  loadOutfits()
})
</script>

<template>
  <div>
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
      <a-typography-title :level="3" style="margin: 0;">服装管理</a-typography-title>
      <a-button type="primary" @click="openCreate">
        <PlusOutlined />新增服装
      </a-button>
    </div>

    <a-table
      :columns="columns"
      :data-source="outfits"
      :loading="loading"
      row-key="id"
      :pagination="{ pageSize: 20 }"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'preview'">
          <a-image
            :src="'http://localhost:8000' + record.imageUrl"
            :width="60"
            :height="60"
            style="border-radius: 8px; object-fit: cover;"
            :preview="{ mask: undefined }"
            :fallback="'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2260%22 height=%2260%22%3E%3Crect fill=%22%23eee%22 width=%2260%22 height=%2260%22/%3E%3Ctext x=%2230%22 y=%2235%22 text-anchor=%22middle%22 fill=%22%23999%22 font-size=%2212%22%3E暂无%3C/text%3E%3C/svg%3E'"
          />
        </template>
        <template v-if="column.key === 'isActive'">
          <a-tag :color="record.isActive ? 'green' : 'default'">
            {{ record.isActive ? '启用' : '停用' }}
          </a-tag>
        </template>
        <template v-if="column.key === 'action'">
          <a-space>
            <a-button type="link" size="small" @click="openEdit(record)">
              <EditOutlined />编辑
            </a-button>
            <a-popconfirm
              title="确定删除该服装？这将同时删除模型文件"
              ok-text="确定"
              cancel-text="取消"
              @confirm="handleDelete(record)"
            >
              <a-button type="link" size="small" danger>
                <DeleteOutlined />删除
              </a-button>
            </a-popconfirm>
          </a-space>
        </template>
      </template>
    </a-table>

    <a-modal
      v-model:open="modalVisible"
      :title="modalTitle"
      :confirm-loading="submitting"
      width="520px"
      @ok="handleSubmit"
    >
      <a-form layout="vertical">
        <a-form-item label="服装名称" required>
          <a-input v-model:value="form.name" placeholder="如：禅意青绿" />
        </a-form-item>

        <a-form-item label="纹理文件（texture_01.png）" :required="!isEdit">
          <div style="margin-bottom: 4px;">
            <input
              ref="textureInput"
              type="file"
              accept="image/png"
              @change="onTextureChange"
              style="display: block;"
            />
          </div>
          <span style="color: #999; font-size: 11px;">
            用于替换 Live2D 模型的 texture_01.png（服装贴图），必须是 PNG 格式
          </span>
          <span v-if="isEdit && !textureFile" style="color: #999; font-size: 11px; display: block;">
            不选择则保留当前纹理
          </span>
        </a-form-item>

        <a-form-item label="预览图（可选）">
          <input
            ref="previewInput"
            type="file"
            accept="image/*"
            @change="onPreviewChange"
            style="display: block;"
          />
          <span style="color: #999; font-size: 11px;">
            用于管理后台列表展示，不传则使用纹理文件作为预览
          </span>
        </a-form-item>

        <a-form-item label="描述">
          <a-textarea v-model:value="form.description" placeholder="服装风格描述" :rows="2" />
        </a-form-item>

        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="排序">
              <a-input-number v-model:value="form.sortOrder" :min="0" style="width: 100%;" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="状态">
              <a-switch v-model:checked="form.isActive" checked-children="启用" un-checked-children="停用" />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-modal>
  </div>
</template>

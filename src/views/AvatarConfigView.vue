<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { SaveOutlined, UndoOutlined } from '@ant-design/icons-vue'
import { useAdminStore } from '../stores/useAdminStore'
import { adminApi } from '../api'
import type { Outfit } from '../types'

const store = useAdminStore()
const loading = ref(false)
const outfitList = ref<Outfit[]>([])

const avatarForm = ref({
  outfit: '禅意青绿',
  defaultEmotion: 'happy',
  voiceEnabled: true,
  voiceSpeed: 1.02,
  autoGreeting: true,
  greetingText: '您好！我是灵山胜境的AI导览员，很高兴为您服务。',
})

const aiForm = ref<any>(null)
const ttsForm = ref<any>(null)
onMounted(async () => {
  loading.value = true
  try {
    await Promise.all([
      store.loadAvatarConfig().then(() => {
        if (store.avatarConfig) {
          avatarForm.value = {
            outfit: store.avatarConfig.outfit || avatarForm.value.outfit,
            defaultEmotion: store.avatarConfig.defaultEmotion || avatarForm.value.defaultEmotion,
            voiceEnabled: store.avatarConfig.voiceEnabled ?? true,
            voiceSpeed: store.avatarConfig.voiceSpeed ?? 1.02,
            autoGreeting: store.avatarConfig.autoGreeting ?? true,
            greetingText: store.avatarConfig.greetingText || avatarForm.value.greetingText,
          }
        }
      }),
      store.loadAIConfig().then(() => {
        if (store.aiConfig) {
          aiForm.value = JSON.parse(JSON.stringify(store.aiConfig))
        } else {
          aiForm.value = {
            apiKey: '',
            baseUrl: 'https://api.deepseek.com',
            model: 'deepseek-chat',
          }
        }
      }),
      store.loadTTSConfig().then(() => { ttsForm.value = JSON.parse(JSON.stringify(store.ttsConfig)) }),
      adminApi.getOutfits().then((list) => { outfitList.value = list }),
    ])
  } finally {
    loading.value = false
  }
})

async function handleSave() {
  try {
    if (store.avatarConfig) {
      await store.saveAvatarConfig({
        ...store.avatarConfig,
        ...avatarForm.value,
      })
    }
    if (aiForm.value) await store.saveAIConfig(aiForm.value)
    if (ttsForm.value) await store.saveTTSConfig(ttsForm.value)
    message.success('配置已保存')
  } catch (e: any) {
    message.error('保存失败')
  }
}

async function handleReset() {
  try {
    await Promise.all([
      store.loadAvatarConfig(),
      store.loadAIConfig(),
      store.loadTTSConfig(),
    ])
    if (store.avatarConfig) {
      avatarForm.value = {
        outfit: store.avatarConfig.outfit || '禅意青绿',
        defaultEmotion: store.avatarConfig.defaultEmotion || 'happy',
        voiceEnabled: store.avatarConfig.voiceEnabled ?? true,
        voiceSpeed: store.avatarConfig.voiceSpeed ?? 1.02,
        autoGreeting: store.avatarConfig.autoGreeting ?? true,
        greetingText: store.avatarConfig.greetingText || '',
      }
    }
    aiForm.value = JSON.parse(JSON.stringify(store.aiConfig))
    ttsForm.value = JSON.parse(JSON.stringify(store.ttsConfig))
    message.success('已恢复默认配置')
  } catch {
    message.error('恢复失败')
  }
}
</script>

<template>
  <div>
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
      <a-typography-title :level="3" style="margin: 0;">数字人配置</a-typography-title>
      <a-space>
        <a-button @click="handleReset">
          <UndoOutlined />恢复默认
        </a-button>
        <a-button type="primary" @click="handleSave">
          <SaveOutlined />保存配置
        </a-button>
      </a-space>
    </div>

    <a-spin :spinning="loading">
      <a-tabs>
        <a-tab-pane key="basic" tab="基础设置">
          <a-form layout="vertical" style="max-width: 600px;">
            <a-form-item label="服装风格">
              <a-select v-model:value="avatarForm.outfit" placeholder="选择数字人服装">
                <a-select-option
                  v-for="outfit in outfitList"
                  :key="outfit.id"
                  :value="outfit.name"
                >
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <img
                      :src="'http://localhost:8000' + outfit.imageUrl"
                      :alt="outfit.name"
                      style="width: 32px; height: 32px; border-radius: 4px; object-fit: cover;"
                    />
                    <span>{{ outfit.name }}</span>
                  </div>
                </a-select-option>
              </a-select>
            </a-form-item>
            <a-form-item label="默认表情">
              <a-select v-model:value="avatarForm.defaultEmotion">
                <a-select-option value="neutral">中性</a-select-option>
                <a-select-option value="happy">微笑</a-select-option>
                <a-select-option value="thinking">思考</a-select-option>
              </a-select>
            </a-form-item>
            <a-form-item label="启用语音播报">
              <a-switch v-model:checked="avatarForm.voiceEnabled" />
            </a-form-item>
            <a-form-item label="语音速度">
              <a-slider v-model:value="avatarForm.voiceSpeed" :min="0.5" :max="2" :step="0.1" style="width: 200px;" />
            </a-form-item>
            <a-form-item label="自动欢迎语">
              <a-switch v-model:checked="avatarForm.autoGreeting" />
            </a-form-item>
            <a-form-item label="欢迎语内容">
              <a-textarea v-model:value="avatarForm.greetingText" :rows="3" />
            </a-form-item>
          </a-form>
        </a-tab-pane>

        <a-tab-pane key="ai" tab="AI 配置">
          <a-empty v-if="!aiForm" description="加载中..." />
          <a-form v-else layout="vertical" style="max-width: 600px;">
            <a-form-item label="API Key">
              <a-input-password v-model:value="aiForm.apiKey" placeholder="输入 API Key" />
            </a-form-item>
            <a-form-item label="Base URL">
              <a-input v-model:value="aiForm.baseUrl" placeholder="https://api.deepseek.com" />
            </a-form-item>
            <a-form-item label="模型名称（Model）">
              <a-input v-model:value="aiForm.model" placeholder="deepseek-chat" />
            </a-form-item>
            <a-form-item label="System Prompt">
              <a-textarea v-model:value="aiForm.systemPrompt" :rows="4" placeholder="自定义 system prompt（可选）" />
            </a-form-item>
          </a-form>
        </a-tab-pane>

        <a-tab-pane key="tts" tab="TTS 配置">
          <a-empty v-if="!ttsForm" description="加载中..." />
          <a-form v-else layout="vertical" style="max-width: 600px;">
            <a-form-item label="启用 TTS">
              <a-switch v-model:checked="ttsForm.enabled" />
            </a-form-item>
            <a-form-item label="服务地址">
              <a-input v-model:value="ttsForm.baseUrl" />
            </a-form-item>
            <a-form-item label="接口路径">
              <a-input v-model:value="ttsForm.apiPath" />
            </a-form-item>
            <a-form-item label="Speaker">
              <a-input v-model:value="ttsForm.speaker" />
            </a-form-item>
          </a-form>
        </a-tab-pane>

      </a-tabs>
    </a-spin>
  </div>
</template>

import { defineStore } from 'pinia'
import { ref } from 'vue'
import { adminApi } from '../api'
import type {
  AvatarConfig,
  DashboardOverview,
  FeedbackItem,
  RoutePlan,
  RuntimeAIConfig,
  Spot,
  TTSConfig,
  TTSStatus,
} from '../types'

export const useAdminStore = defineStore('admin', () => {
  const spots = ref<Spot[]>([])
  const routes = ref<RoutePlan[]>([])
  const dashboard = ref<DashboardOverview | null>(null)
  const aiConfig = ref<RuntimeAIConfig | null>(null)
  const ttsConfig = ref<TTSConfig | null>(null)
  const ttsStatus = ref<TTSStatus | null>(null)
  const avatarConfig = ref<AvatarConfig | null>(null)
  const feedbacks = ref<FeedbackItem[]>([])

  async function loadSpots() {
    spots.value = await adminApi.getSpots()
  }

  async function loadDashboard() {
    dashboard.value = await adminApi.getDashboard()
  }

  async function loadFeedbacks(status?: string) {
    feedbacks.value = await adminApi.getFeedbacks(status)
  }

  async function updateFeedbackStatus(id: number, status: FeedbackItem['status'], adminNote = '') {
    await adminApi.updateFeedback(id, status, adminNote)
    await loadFeedbacks()
    await loadDashboard()
  }

  async function loadAIConfig() {
    aiConfig.value = await adminApi.getConfig('ai')
  }

  async function saveAIConfig(config: RuntimeAIConfig) {
    aiConfig.value = await adminApi.updateConfig('ai', config)
  }

  async function loadTTSConfig() {
    ttsConfig.value = await adminApi.getConfig('tts')
  }

  async function saveTTSConfig(config: TTSConfig) {
    ttsConfig.value = await adminApi.updateConfig('tts', config)
  }

  async function loadAvatarConfig() {
    avatarConfig.value = await adminApi.getConfig('avatar')
  }

  async function saveAvatarConfig(config: AvatarConfig) {
    avatarConfig.value = await adminApi.updateConfig('avatar', config)
  }

  async function refreshTTSStatus() {
    try {
      const config = await adminApi.getConfig('tts')
      const resp = await fetch(`${config.baseUrl.replace(/\/$/, '')}${config.apiPath || '/docs'}`, {
        signal: AbortSignal.timeout(2500),
      })
      ttsStatus.value = {
        enabled: config.enabled,
        healthy: resp.ok,
        provider: config.baseUrl,
        detail: resp.ok ? 'TTS ready' : `HTTP ${resp.status}`,
      }
    } catch {
      ttsStatus.value = {
        enabled: false,
        healthy: false,
        provider: '',
        detail: 'TTS 服务不可用',
      }
    }
  }

  return {
    spots, routes, dashboard, aiConfig, ttsConfig, ttsStatus, avatarConfig, feedbacks,
    loadSpots, loadDashboard, loadFeedbacks, updateFeedbackStatus, loadAIConfig, saveAIConfig,
    loadTTSConfig, saveTTSConfig, loadAvatarConfig, saveAvatarConfig,
    refreshTTSStatus,
  }
})

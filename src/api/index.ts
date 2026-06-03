import { apiGet, apiPut, apiPost, apiDelete } from './http'
import type {
  Spot,
  RoutePlan,
  DashboardOverview,
  RuntimeAIConfig,
  TTSConfig,
  AvatarConfig,
  FeedbackItem,
  Outfit,
} from '../types'

export const adminApi = {
  // Spots
  getSpots(): Promise<Spot[]> {
    return apiGet('/api/spots').then((r) => r.data)
  },
  getSpot(id: string): Promise<Spot> {
    return apiGet(`/api/spots/${id}`).then((r) => r.data)
  },
  createSpot(spot: Spot): Promise<Spot> {
    return apiPost('/api/spots', spot).then((r) => r.data)
  },
  updateSpot(id: string, spot: Spot): Promise<Spot> {
    return apiPut(`/api/spots/${id}`, spot).then((r) => r.data)
  },
  deleteSpot(id: string): Promise<void> {
    return apiDelete(`/api/spots/${id}`).then(() => undefined)
  },

  // Routes
  getRoutes(interest?: string): Promise<RoutePlan[]> {
    return apiGet('/api/routes', { params: interest ? { interest } : {} }).then((r) => r.data)
  },
  createRoute(route: RoutePlan): Promise<RoutePlan> {
    return apiPost('/api/routes', route).then((r) => r.data)
  },
  updateRoute(id: string, route: RoutePlan): Promise<RoutePlan> {
    return apiPut(`/api/routes/${id}`, route).then((r) => r.data)
  },
  deleteRoute(id: string): Promise<void> {
    return apiDelete(`/api/routes/${id}`).then(() => undefined)
  },

  // Dashboard
  getDashboard(): Promise<DashboardOverview> {
    return apiGet('/api/admin/dashboard/overview').then((r) => r.data)
  },

  getFeedbacks(status?: string): Promise<FeedbackItem[]> {
    return apiGet('/api/admin/feedbacks', { params: status ? { status } : {} }).then((r) => r.data)
  },
  updateFeedback(id: number, status: string, adminNote = ''): Promise<void> {
    return apiPut(`/api/admin/feedbacks/${id}`, { status, adminNote }).then(() => undefined)
  },

  // Outfits
  getOutfits(includeInactive = false): Promise<Outfit[]> {
    return apiGet('/api/outfits', { params: includeInactive ? { include_inactive: true } : {} }).then((r) => r.data)
  },
  createOutfit(formData: FormData): Promise<{ ok: boolean; id: number }> {
    return apiPost('/api/outfits', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data)
  },
  updateOutfit(id: number, formData: FormData): Promise<{ ok: boolean }> {
    return apiPut(`/api/outfits/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data)
  },
  deleteOutfit(id: number): Promise<void> {
    return apiDelete(`/api/outfits/${id}`).then(() => undefined)
  },

  // Configs
  getConfig(key: string): Promise<any> {
    return apiGet(`/api/config/${key}`).then((r) => r.data)
  },
  updateConfig(key: string, value: any): Promise<any> {
    return apiPut(`/api/config/${key}`, { value }).then((r) => r.data)
  },

}

export default adminApi

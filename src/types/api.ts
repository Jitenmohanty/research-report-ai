// API Types for Research Report Generation Application
export interface UserResponse {
  id: number
  email: string
  username: string
  created_at: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
}

export interface KeyPoint {
  title: string
  content: string
  sources?: string[]
  importance_score?: number
}

export interface SourceItem {
  title: string
  url?: string
  description?: string
  credibility_score?: number
}

export interface Report {
  id: number
  topic: string
  summary?: string
  key_points?: KeyPoint[]
  sources?: SourceItem[]
  confidence?: number
  generated_at?: string
  user_id?: number
}

export interface ReportCreateRequest {
  query: string
  forceRefresh?: boolean
}

export interface AnalyticsUserStats {
  total_reports: number
  average_confidence: number | null
  reports_this_week: number
  member_since: string | null
}

export interface PopularTopic {
  topic: string
  count: number
}

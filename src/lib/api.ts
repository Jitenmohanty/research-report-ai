// API Client for Research Report Generation Application
const BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"

async function request<T>(path: string, opts: RequestInit = {}) {
  const res = await fetch(`${BASE}${path}`, {
    credentials: "include",
    ...opts,
  })
  if (!res.ok) {
    const contentType = res.headers.get("content-type") || ""
    const body = contentType.includes("application/json")
      ? await res.json().catch(() => null)
      : await res.text().catch(() => null)
    const err: any = new Error(body?.error || res.statusText || "Request failed")
    err.status = res.status
    err.body = body
    throw err
  }
  // if empty body
  if (res.status === 204) return null as unknown as T
  // if pdf
  if (res.headers.get("content-type")?.includes("application/pdf")) return res.blob() as unknown as T
  return (await res.json()) as T
}

import type {
  UserResponse,
  TokenResponse,
  Report,
  ReportCreateRequest,
  AnalyticsUserStats,
  PopularTopic,
} from "../types/api"

export async function register(payload: { email: string; username: string; password: string }) {
  return request<UserResponse>("/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
}

export async function login(payload: { email: string; password: string }) {
  return request<TokenResponse>("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
}

export async function getProfile(token: string) {
  return request<UserResponse>("/auth/profile", {
    method: "GET",
    headers: {
      "Content-Type": "application/json", // optional for GET
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function generateReport(payload: ReportCreateRequest, token: string) {
  return request<Report>("/api/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  })
}

export async function listReports(token: string) {
  return request<Report[]>("/api/reports", {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function getReport(id: number, token: string) {
  return request<Report>(`/api/reports/${id}`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function deleteReport(id: number, token: string) {
  return request<{ message: string }>(`/api/reports/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function downloadReportPdf(id: number, token: string) {
  return request<Blob>(`/api/reports/${id}/pdf`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function getPopularTopics() {
  return request<PopularTopic[]>("/api/analytics/popular-topics")
}

export async function getUserStats(token: string) {
  return request<AnalyticsUserStats>("/api/analytics/user-stats", {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  })
}

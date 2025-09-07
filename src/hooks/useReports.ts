"use client"

import { useState } from "react"
import * as api from "../lib/api"
import type { Report } from "../types/api"

export function useReports(token: string | null) {
  const [loading, setLoading] = useState(false)
  const [reports, setReports] = useState<Report[]>([])

  async function fetchReports() {
    if (!token) return
    setLoading(true)
    try {
      const res = await api.listReports(token)
      setReports(res)
    } finally {
      setLoading(false)
    }
  }

  async function generate(query: string, forceRefresh = false) {
    if (!token) throw new Error("No auth token")
    setLoading(true)
    try {
      const r = await api.generateReport({ query, forceRefresh }, token)
      // update local list
      setReports((prev) => [r, ...prev])
      return r
    } finally {
      setLoading(false)
    }
  }

  async function remove(id: number) {
    if (!token) throw new Error("No auth token")
    await api.deleteReport(id, token)
    setReports((prev) => prev.filter((p) => p.id !== id))
  }

  return { loading, reports, fetchReports, generate, remove }
}

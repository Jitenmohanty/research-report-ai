"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "../src/context/AuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Search, AlertCircle } from "lucide-react"
import { useReports } from "../src/hooks/useReports"

interface GenerateReportFormProps {
  initialQuery?: string
  onSuccess?: (reportId: number) => void
  compact?: boolean
}

export function GenerateReportForm({ initialQuery = "", onSuccess, compact = false }: GenerateReportFormProps) {
  const router = useRouter()
  const { token } = useAuth()
  const { generate } = useReports(token)

  const [query, setQuery] = useState(initialQuery)
  const [forceRefresh, setForceRefresh] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim() || !token) return

    setLoading(true)
    setError("")

    try {
      const report = await generate(query.trim(), forceRefresh)
      if (onSuccess) {
        onSuccess(report.id)
      } else {
        router.push(`/reports/${report.id}`)
      }
    } catch (err: any) {
      setError(err.message || "Failed to generate report. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="query">Research Topic</Label>
        <Input
          id="query"
          placeholder="e.g., Impact of AI in healthcare, Climate change solutions..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={loading}
        />
      </div>

      {!compact && (
        <div className="flex items-center space-x-2">
          <Checkbox
            id="forceRefresh"
            checked={forceRefresh}
            onCheckedChange={(checked) => setForceRefresh(checked as boolean)}
            disabled={loading}
          />
          <Label htmlFor="forceRefresh" className="text-sm">
            Force refresh (ignore cached results)
          </Label>
        </div>
      )}

      <Button type="submit" disabled={!query.trim() || loading} className="w-full">
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Generating...
          </>
        ) : (
          <>
            <Search className="h-4 w-4 mr-2" />
            Generate Report
          </>
        )}
      </Button>
    </form>
  )
}

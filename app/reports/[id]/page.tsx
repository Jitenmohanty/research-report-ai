"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useAuth } from "../../../src/context/AuthContext"
import { AuthGuard } from "../../../components/auth-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { ArrowLeft, Download, Trash2, ExternalLink, Award, Calendar, FileText, Loader2 } from "lucide-react"
import * as api from "../../../src/lib/api"
import type { Report } from "../../../src/types/api"
import Link from "next/link"

export default function ReportDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { token } = useAuth()
  const [report, setReport] = useState<Report | null>(null)
  const [loading, setLoading] = useState(true)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [downloadLoading, setDownloadLoading] = useState(false)

  const reportId = Number.parseInt(params.id as string)

  useEffect(() => {
    if (token && reportId) {
      fetchReport()
    }
  }, [token, reportId])

  const fetchReport = async () => {
    if (!token) return
    try {
      const reportData = await api.getReport(reportId, token)
      setReport(reportData)
    } catch (error) {
      console.error("Failed to fetch report:", error)
      router.push("/reports")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!token) return
    try {
      await api.deleteReport(reportId, token)
      router.push("/reports")
    } catch (error) {
      console.error("Failed to delete report:", error)
    }
  }

  const handleDownload = async () => {
    if (!token || !report) return
    setDownloadLoading(true)
    try {
      const blob = await api.downloadReportPdf(reportId, token)
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${report.topic.replace(/[^a-z0-9]/gi, "_").toLowerCase()}_report.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Failed to download report:", error)
    } finally {
      setDownloadLoading(false)
    }
  }

  if (loading) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="flex items-center space-x-2">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <span className="text-muted-foreground">Loading report...</span>
          </div>
        </div>
      </AuthGuard>
    )
  }

  if (!report) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">Report not found</h2>
            <p className="text-muted-foreground mb-4">
              The report you're looking for doesn't exist or has been deleted.
            </p>
            <Link href="/reports">
              <Button>Back to Reports</Button>
            </Link>
          </div>
        </div>
      </AuthGuard>
    )
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Link href="/reports">
                  <Button variant="ghost" size="sm">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Reports
                  </Button>
                </Link>
                <div>
                  <h1 className="text-xl font-bold text-foreground line-clamp-1">{report.topic}</h1>
                  <div className="flex items-center space-x-4 mt-1">
                    {report.confidence && (
                      <Badge variant={report.confidence >= 80 ? "default" : "secondary"}>
                        <Award className="h-3 w-3 mr-1" />
                        {report.confidence}% confidence
                      </Badge>
                    )}
                    {report.generated_at && (
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Calendar className="h-3 w-3 mr-1" />
                        {new Date(report.generated_at).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button variant="outline" onClick={handleDownload} disabled={downloadLoading}>
                  {downloadLoading ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4 mr-2" />
                  )}
                  Download PDF
                </Button>
                <Button variant="outline" onClick={() => setDeleteDialogOpen(true)}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8 max-w-4xl">
          {/* Executive Summary */}
          {report.summary && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Executive Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-foreground leading-relaxed">{report.summary}</p>
              </CardContent>
            </Card>
          )}

          {/* Key Points */}
          {report.key_points && report.key_points.length > 0 && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Key Findings</CardTitle>
                <CardDescription>Main insights and important points from the research</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {report.key_points.map((point, index) => (
                  <div key={index} className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <div className="flex items-center justify-center w-6 h-6 bg-primary/10 rounded-full flex-shrink-0 mt-0.5">
                        <span className="text-xs font-medium text-primary">{index + 1}</span>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground mb-2">{point.title}</h3>
                        <p className="text-muted-foreground leading-relaxed">{point.content}</p>
                        {point.importance_score && (
                          <div className="mt-2">
                            <Badge variant="outline" className="text-xs">
                              Importance: {Math.round(point.importance_score * 100)}%
                            </Badge>
                          </div>
                        )}
                        {point.sources && point.sources.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-medium text-muted-foreground mb-1">Supporting sources:</p>
                            <div className="flex flex-wrap gap-1">
                              {point.sources.map((source, sourceIndex) => (
                                <Badge key={sourceIndex} variant="secondary" className="text-xs">
                                  {source}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    {index < report.key_points!.length - 1 && <Separator />}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Sources */}
          {report.sources && report.sources.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Sources & References</CardTitle>
                <CardDescription>Credible sources used in this research report</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {report.sources.map((source, index) => (
                    <div key={index} className="flex items-start space-x-3 p-3 border border-border rounded-lg">
                      <div className="flex items-center justify-center w-6 h-6 bg-secondary/10 rounded-full flex-shrink-0 mt-0.5">
                        <span className="text-xs font-medium text-secondary">{index + 1}</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-foreground">{source.title}</h4>
                            {source.description && (
                              <p className="text-sm text-muted-foreground mt-1">{source.description}</p>
                            )}
                            {source.url && (
                              <a
                                href={source.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center text-sm text-primary hover:underline mt-2"
                              >
                                Visit source
                                <ExternalLink className="h-3 w-3 ml-1" />
                              </a>
                            )}
                          </div>
                          {source.credibility_score && (
                            <Badge variant={source.credibility_score >= 0.8 ? "default" : "secondary"} className="ml-2">
                              {Math.round(source.credibility_score * 100)}% credible
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Report</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete "{report.topic}"? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
                Delete Report
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AuthGuard>
  )
}

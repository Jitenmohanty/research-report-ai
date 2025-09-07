"use client"

import { useEffect, useState } from "react"
import { useAuth } from "../../src/context/AuthContext"
import { AuthGuard } from "../../components/auth-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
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
import {
  FileText,
  Search,
  MoreHorizontal,
  Eye,
  Download,
  Trash2,
  ArrowLeft,
  Plus,
  Filter,
  Calendar,
  TrendingUp,
} from "lucide-react"
import { useReports } from "../../src/hooks/useReports"
import * as api from "../../src/lib/api"
import Link from "next/link"

export default function ReportsPage() {
  const { token } = useAuth()
  const { reports, fetchReports, remove, loading } = useReports(token)
  const [searchQuery, setSearchQuery] = useState("")
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [reportToDelete, setReportToDelete] = useState<number | null>(null)
  const [sortBy, setSortBy] = useState<"date" | "confidence" | "topic">("date")

  useEffect(() => {
    if (token) {
      fetchReports()
    }
  }, [token])

  const filteredReports = reports
    .filter((report) => report.topic.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      switch (sortBy) {
        case "date":
          return new Date(b.generated_at || 0).getTime() - new Date(a.generated_at || 0).getTime()
        case "confidence":
          return (b.confidence || 0) - (a.confidence || 0)
        case "topic":
          return a.topic.localeCompare(b.topic)
        default:
          return 0
      }
    })

  const handleDelete = async () => {
    if (reportToDelete && token) {
      try {
        await remove(reportToDelete)
        setDeleteDialogOpen(false)
        setReportToDelete(null)
      } catch (error) {
        console.error("Failed to delete report:", error)
      }
    }
  }

  const handleDownload = async (reportId: number, topic: string) => {
    if (!token) return
    try {
      const blob = await api.downloadReportPdf(reportId, token)
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${topic.replace(/[^a-z0-9]/gi, "_").toLowerCase()}_report.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Failed to download report:", error)
    }
  }

  const getConfidenceBadgeVariant = (confidence?: number) => {
    if (!confidence) return "secondary"
    if (confidence >= 80) return "default"
    if (confidence >= 60) return "secondary"
    return "outline"
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Dashboard
                  </Button>
                </Link>
                <div>
                  <h1 className="text-xl font-bold text-foreground">Research Reports</h1>
                  <p className="text-sm text-muted-foreground">Manage and view all your generated reports</p>
                </div>
              </div>
              <Link href="/generate">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  New Report
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{reports.length}</div>
                <p className="text-xs text-muted-foreground">All time</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">This Month</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {
                    reports.filter((r) => {
                      if (!r.generated_at) return false
                      const reportDate = new Date(r.generated_at)
                      const now = new Date()
                      return reportDate.getMonth() === now.getMonth() && reportDate.getFullYear() === now.getFullYear()
                    }).length
                  }
                </div>
                <p className="text-xs text-muted-foreground">Reports generated</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg. Quality</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {reports.length > 0
                    ? Math.round(reports.reduce((sum, r) => sum + (r.confidence || 0), 0) / reports.length) + "%"
                    : "N/A"}
                </div>
                <p className="text-xs text-muted-foreground">Confidence score</p>
              </CardContent>
            </Card>
          </div>

          {/* Search and Filters */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search reports by topic..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <Filter className="h-4 w-4 mr-2" />
                      Sort by: {sortBy === "date" ? "Date" : sortBy === "confidence" ? "Quality" : "Topic"}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => setSortBy("date")}>Date Created</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortBy("confidence")}>Quality Score</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortBy("topic")}>Topic (A-Z)</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardContent>
          </Card>

          {/* Reports Table */}
          <Card>
            <CardHeader>
              <CardTitle>Your Reports</CardTitle>
              <CardDescription>
                {filteredReports.length} of {reports.length} reports
                {searchQuery && ` matching "${searchQuery}"`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-12 bg-muted rounded"></div>
                    </div>
                  ))}
                </div>
              ) : filteredReports.length > 0 ? (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Topic</TableHead>
                        <TableHead>Quality</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredReports.map((report) => (
                        <TableRow key={report.id}>
                          <TableCell>
                            <div className="max-w-md">
                              <Link href={`/reports/${report.id}`}>
                                <h4 className="font-medium text-foreground hover:text-primary transition-colors line-clamp-2">
                                  {report.topic}
                                </h4>
                              </Link>
                              {report.summary && (
                                <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{report.summary}</p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {report.confidence ? (
                              <Badge variant={getConfidenceBadgeVariant(report.confidence)}>
                                {report.confidence}% confidence
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground text-sm">N/A</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              {report.generated_at ? (
                                <>
                                  <div>{new Date(report.generated_at).toLocaleDateString()}</div>
                                  <div className="text-muted-foreground">
                                    {new Date(report.generated_at).toLocaleTimeString([], {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </div>
                                </>
                              ) : (
                                "Recently"
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem asChild>
                                  <Link href={`/reports/${report.id}`}>
                                    <Eye className="h-4 w-4 mr-2" />
                                    View Report
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleDownload(report.id, report.topic)}>
                                  <Download className="h-4 w-4 mr-2" />
                                  Download PDF
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => {
                                    setReportToDelete(report.id)
                                    setDeleteDialogOpen(true)
                                  }}
                                  className="text-destructive"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">
                    {searchQuery ? "No reports found" : "No reports yet"}
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    {searchQuery
                      ? `No reports match "${searchQuery}". Try a different search term.`
                      : "Generate your first research report to get started."}
                  </p>
                  {!searchQuery && (
                    <Link href="/generate">
                      <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        Generate Report
                      </Button>
                    </Link>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Report</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this report? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AuthGuard>
  )
}

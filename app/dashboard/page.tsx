"use client"

import { useEffect, useState } from "react"
import { useAuth } from "../../src/context/AuthContext"
import { AuthGuard } from "../../components/auth-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  FileText,
  TrendingUp,
  Users,
  Calendar,
  Search,
  Plus,
  BarChart3,
  LogOut,
  Settings,
  Download,
} from "lucide-react"
import { useReports } from "../../src/hooks/useReports"
import * as api from "../../src/lib/api"
import type { AnalyticsUserStats, PopularTopic } from "../../src/types/api"
import Link from "next/link"

export default function DashboardPage() {
  const { user, token, logout } = useAuth()
  const { reports, fetchReports, loading: reportsLoading } = useReports(token)
  const [userStats, setUserStats] = useState<AnalyticsUserStats | null>(null)
  const [popularTopics, setPopularTopics] = useState<PopularTopic[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [statsLoading, setStatsLoading] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Move date formatting to a function that only runs on client
  const formatDate = (date: string | Date) => {
    if (!mounted) return "Loading..." // Return consistent placeholder during SSR
    return new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" }).format(new Date(date))
  }

  // Helper function for consistent date formatting
  const formatMemberSince = (date: string) => {
    if (!mounted) return "Loading..." // Return consistent placeholder during SSR
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    })
  }

  // Helper function for report dates
  const formatReportDate = (date: string) => {
    if (!mounted) return "Loading..." // Return consistent placeholder during SSR
    return new Date(date).toLocaleDateString()
  }

  useEffect(() => {
    if (token) {
      fetchReports()
      fetchUserStats()
      fetchPopularTopics()
    }
  }, [token])

  const fetchUserStats = async () => {
    if (!token) return
    try {
      const stats = await api.getUserStats(token)
      setUserStats(stats)
    } catch (error) {
      console.error("Failed to fetch user stats:", error)
    } finally {
      setStatsLoading(false)
    }
  }

  const fetchPopularTopics = async () => {
    try {
      const topics = await api.getPopularTopics()
      setPopularTopics(topics.slice(0, 5)) // Show top 5
    } catch (error) {
      console.error("Failed to fetch popular topics:", error)
    }
  }

  const recentReports = reports.slice(0, 3)

  // Add token redirect check
  useEffect(() => {
    if (mounted && !user && !token) {
      // Redirect to login if no user/token after component mounts
      window.location.href = '/login'
    }
  }, [mounted, user, token])

  // Add this after all your useEffects
if (!mounted || !user || !token) {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center space-y-6">
          <div className="grid grid-cols-3 gap-2">
            <div className="h-3 w-3 bg-primary rounded-full animate-bounce"></div>
            <div className="h-3 w-3 bg-primary rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
            <div className="h-3 w-3 bg-primary rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
          </div>
          <div className="text-center space-y-2">
            <p className="text-lg font-medium text-foreground">Welcome back, {user?.username || 'User'}</p>
            <p className="text-sm text-muted-foreground">Loading your reports and analytics</p>
          </div>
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
                <div className="p-2 bg-primary rounded-lg">
                  <FileText className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-foreground">Research Reports AI</h1>
                  <p className="text-sm text-muted-foreground">Welcome back, {user?.username}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm">
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </Button>
                <Button variant="ghost" size="sm" onClick={logout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign out
                </Button>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{statsLoading ? "..." : userStats?.total_reports || 0}</div>
                <p className="text-xs text-muted-foreground">{statsLoading ? "Loading..." : "All time"}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">This Week</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{statsLoading ? "..." : userStats?.reports_this_week || 0}</div>
                <p className="text-xs text-muted-foreground">Reports generated</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg. Confidence</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {statsLoading
                    ? "..."
                    : userStats?.average_confidence
                      ? `${Math.round(userStats.average_confidence)}%`
                      : "N/A"}
                </div>
                <p className="text-xs text-muted-foreground">Report quality score</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Member Since</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {statsLoading
                    ? "..."
                    : userStats?.member_since
                      ? formatMemberSince(userStats.member_since)
                      : "Recently"}
                </div>
                <p className="text-xs text-muted-foreground">Account created</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Quick Generate */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Plus className="h-5 w-5 mr-2" />
                    Generate New Report
                  </CardTitle>
                  <CardDescription>
                    Enter a research topic to generate a comprehensive report with AI analysis
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex space-x-2">
                    <div className="flex-1">
                      <Label htmlFor="search" className="sr-only">
                        Research topic
                      </Label>
                      <Input
                        id="search"
                        placeholder="e.g., Impact of AI in healthcare, Climate change solutions..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                    <Link href={`/generate${searchQuery ? `?query=${encodeURIComponent(searchQuery)}` : ""}`}>
                      <Button>
                        <Search className="h-4 w-4 mr-2" />
                        Generate
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Reports */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Recent Reports</CardTitle>
                    <CardDescription>Your latest research reports</CardDescription>
                  </div>
                  <Link href="/reports">
                    <Button variant="outline" size="sm">
                      View all
                    </Button>
                  </Link>
                </CardHeader>
                <CardContent>
                  {reportsLoading ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse">
                          <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                          <div className="h-3 bg-muted rounded w-1/2"></div>
                        </div>
                      ))}
                    </div>
                  ) : recentReports.length > 0 ? (
                    <div className="space-y-4">
                      {recentReports.map((report) => (
                        <div
                          key={report.id}
                          className="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex-1">
                            <Link href={`/reports/${report.id}`}>
                              <h4 className="font-medium text-foreground hover:text-primary transition-colors line-clamp-1">
                                {report.topic}
                              </h4>
                            </Link>
                            <div className="flex items-center space-x-2 mt-1">
                              {report.confidence && (
                                <Badge variant="secondary" className="text-xs">
                                  {report.confidence}% confidence
                                </Badge>
                              )}
                              <span className="text-xs text-muted-foreground">
                                {report.generated_at ? formatReportDate(report.generated_at) : "Recently"}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Button variant="ghost" size="sm">
                              <Download className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No reports yet</p>
                      <p className="text-sm text-muted-foreground">
                        Generate your first research report to get started
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Popular Topics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="h-5 w-5 mr-2" />
                    Trending Topics
                  </CardTitle>
                  <CardDescription>Popular research topics this week</CardDescription>
                </CardHeader>
                <CardContent>
                  {popularTopics.length > 0 ? (
                    <div className="space-y-3">
                      {popularTopics.map((topic, index) => (
                        <div key={topic.topic} className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium text-muted-foreground">#{index + 1}</span>
                            <span className="text-sm text-foreground capitalize line-clamp-1">{topic.topic}</span>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {topic.count}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Loading trending topics...</p>
                  )}
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Link href="/reports" className="block">
                    <Button variant="outline" className="w-full justify-start bg-transparent">
                      <FileText className="h-4 w-4 mr-2" />
                      View All Reports
                    </Button>
                  </Link>
                  <Link href="/analytics" className="block">
                    <Button variant="outline" className="w-full justify-start bg-transparent">
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Analytics Dashboard
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}
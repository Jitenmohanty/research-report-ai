"use client"

import { useEffect, useState } from "react"
import { useAuth } from "../../src/context/AuthContext"
import { AuthGuard } from "../../components/auth-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FileText, Calendar, ArrowLeft, Target, Award } from "lucide-react"
import { useReports } from "../../src/hooks/useReports"
import * as api from "../../src/lib/api"
import type { AnalyticsUserStats, PopularTopic } from "../../src/types/api"
import Link from "next/link"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"

export default function AnalyticsPage() {
  const { user, token } = useAuth()
  const { reports, fetchReports } = useReports(token)
  const [userStats, setUserStats] = useState<AnalyticsUserStats | null>(null)
  const [popularTopics, setPopularTopics] = useState<PopularTopic[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (token) {
      fetchReports()
      fetchAnalytics()
    }
  }, [token])

  const fetchAnalytics = async () => {
    if (!token) return
    try {
      const [stats, topics] = await Promise.all([api.getUserStats(token), api.getPopularTopics()])
      setUserStats(stats)
      setPopularTopics(topics)
    } catch (error) {
      console.error("Failed to fetch analytics:", error)
    } finally {
      setLoading(false)
    }
  }

  // Process data for charts
  const confidenceData = reports
    .map((report, index) => ({
      name: `Report ${index + 1}`,
      confidence: report.confidence || 0,
      topic: report.topic.substring(0, 20) + (report.topic.length > 20 ? "..." : ""),
    }))
    .slice(0, 10)

  const topicDistribution = popularTopics.slice(0, 6).map((topic, index) => ({
    name: topic.topic.charAt(0).toUpperCase() + topic.topic.slice(1),
    value: topic.count,
    color: `hsl(${200 + index * 30}, 70%, 50%)`,
  }))

  const monthlyReports = reports.reduce(
    (acc, report) => {
      if (report.generated_at) {
        const month = new Date(report.generated_at).toLocaleDateString("en-US", { month: "short" })
        acc[month] = (acc[month] || 0) + 1
      }
      return acc
    },
    {} as Record<string, number>,
  )

  const monthlyData = Object.entries(monthlyReports).map(([month, count]) => ({
    month,
    reports: count,
  }))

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
                  <h1 className="text-xl font-bold text-foreground">Analytics Dashboard</h1>
                  <p className="text-sm text-muted-foreground">Insights into your research patterns</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <div className="animate-pulse space-y-2">
                      <div className="h-4 bg-muted rounded w-1/2"></div>
                      <div className="h-8 bg-muted rounded w-3/4"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <>
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
                    <FileText className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{userStats?.total_reports || 0}</div>
                    <p className="text-xs text-muted-foreground">
                      Since{" "}
                      {userStats?.member_since ? new Date(userStats.member_since).toLocaleDateString() : "joining"}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Weekly Activity</CardTitle>
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{userStats?.reports_this_week || 0}</div>
                    <p className="text-xs text-muted-foreground">Reports this week</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Avg. Quality</CardTitle>
                    <Award className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {userStats?.average_confidence ? `${Math.round(userStats.average_confidence)}%` : "N/A"}
                    </div>
                    <p className="text-xs text-muted-foreground">Confidence score</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Research Focus</CardTitle>
                    <Target className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {popularTopics[0]?.topic.charAt(0).toUpperCase() + popularTopics[0]?.topic.slice(1) || "Various"}
                    </div>
                    <p className="text-xs text-muted-foreground">Most popular topic</p>
                  </CardContent>
                </Card>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                {/* Report Confidence Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle>Report Quality Scores</CardTitle>
                    <CardDescription>Confidence levels of your recent reports</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={confidenceData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis domain={[0, 100]} />
                          <Tooltip
                            formatter={(value, name, props) => [`${value}%`, "Confidence", props.payload.topic]}
                          />
                          <Bar dataKey="confidence" fill="hsl(var(--primary))" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                {/* Topic Distribution */}
                <Card>
                  <CardHeader>
                    <CardTitle>Popular Research Topics</CardTitle>
                    <CardDescription>Distribution of trending research areas</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={topicDistribution}
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                          >
                            {topicDistribution.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Monthly Activity */}
              {monthlyData.length > 0 && (
                <Card className="mb-8">
                  <CardHeader>
                    <CardTitle>Monthly Report Generation</CardTitle>
                    <CardDescription>Your research activity over time</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={monthlyData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="reports" fill="hsl(var(--secondary))" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Detailed Topic List */}
              <Card>
                <CardHeader>
                  <CardTitle>Trending Research Topics</CardTitle>
                  <CardDescription>Most popular topics across all users</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {popularTopics.map((topic, index) => (
                      <div
                        key={topic.topic}
                        className="flex items-center justify-between p-3 border border-border rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center justify-center w-8 h-8 bg-primary/10 rounded-full">
                            <span className="text-sm font-medium text-primary">#{index + 1}</span>
                          </div>
                          <div>
                            <h4 className="font-medium text-foreground capitalize">{topic.topic}</h4>
                            <p className="text-sm text-muted-foreground">Research topic</p>
                          </div>
                        </div>
                        <Badge variant="secondary">{topic.count} reports</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </AuthGuard>
  )
}

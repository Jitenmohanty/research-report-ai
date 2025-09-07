"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "../../src/context/AuthContext"
import { AuthGuard } from "../../components/auth-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, Sparkles, Search, CheckCircle, AlertCircle, Loader2, Lightbulb, TrendingUp } from "lucide-react"
import { useReports } from "../../src/hooks/useReports"
import * as api from "../../src/lib/api"
import type { PopularTopic } from "../../src/types/api"
import Link from "next/link"

const GENERATION_STEPS = [
  { id: 1, name: "Analyzing query", description: "Understanding your research topic" },
  { id: 2, name: "Gathering sources", description: "Finding credible information" },
  { id: 3, name: "Processing data", description: "Analyzing and synthesizing content" },
  { id: 4, name: "Generating insights", description: "Creating key findings and summary" },
  { id: 5, name: "Finalizing report", description: "Formatting and quality checks" },
]

export default function GeneratePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { token } = useAuth()
  const { generate } = useReports(token)

  const [query, setQuery] = useState(searchParams.get("query") || "")
  const [forceRefresh, setForceRefresh] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState("")
  const [popularTopics, setPopularTopics] = useState<PopularTopic[]>([])

  useEffect(() => {
    fetchPopularTopics()
  }, [])

  const fetchPopularTopics = async () => {
    try {
      const topics = await api.getPopularTopics()
      setPopularTopics(topics.slice(0, 8))
    } catch (error) {
      console.error("Failed to fetch popular topics:", error)
    }
  }

  const handleGenerate = async () => {
    if (!query.trim() || !token) return

    setIsGenerating(true)
    setError("")
    setCurrentStep(0)
    setProgress(0)

    try {
      // Simulate progress steps
      const progressInterval = setInterval(() => {
        setCurrentStep((prev) => {
          const next = prev + 1
          setProgress((next / GENERATION_STEPS.length) * 100)
          if (next >= GENERATION_STEPS.length) {
            clearInterval(progressInterval)
          }
          return next
        })
      }, 1500)

      const report = await generate(query.trim(), forceRefresh)
      clearInterval(progressInterval)
      setProgress(100)
      setCurrentStep(GENERATION_STEPS.length)

      // Navigate to the generated report
      setTimeout(() => {
        router.push(`/reports/${report.id}`)
      }, 1000)
    } catch (err: any) {
      setError(err.message || "Failed to generate report. Please try again.")
      setIsGenerating(false)
      setCurrentStep(0)
      setProgress(0)
    }
  }

  const handleTopicClick = (topic: string) => {
    setQuery(topic)
  }

  const suggestedQueries = [
    "Impact of artificial intelligence on healthcare",
    "Climate change solutions and renewable energy",
    "Future of remote work and digital transformation",
    "Cybersecurity trends and best practices",
    "Sustainable business practices and ESG",
    "Blockchain technology applications beyond cryptocurrency",
  ]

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
                  <h1 className="text-xl font-bold text-foreground">Generate Research Report</h1>
                  <p className="text-sm text-muted-foreground">Create comprehensive AI-powered research reports</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8 max-w-4xl">
          {!isGenerating ? (
            <>
              {/* Main Generation Form */}
              <Card className="mb-8">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Sparkles className="h-5 w-5 mr-2 text-primary" />
                    What would you like to research?
                  </CardTitle>
                  <CardDescription>
                    Enter a research topic and we'll generate a comprehensive report with credible sources and key
                    insights.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="query">Research Topic</Label>
                    <Textarea
                      id="query"
                      placeholder="e.g., Impact of artificial intelligence on healthcare, Climate change solutions, Future of remote work..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      rows={3}
                      className="resize-none"
                    />
                    <p className="text-xs text-muted-foreground">
                      Be specific for better results. Include context, timeframes, or particular aspects you're
                      interested in.
                    </p>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="forceRefresh"
                      checked={forceRefresh}
                      onCheckedChange={(checked) => setForceRefresh(checked as boolean)}
                    />
                    <Label htmlFor="forceRefresh" className="text-sm">
                      Force refresh (ignore cached results)
                    </Label>
                  </div>

                  <Button onClick={handleGenerate} disabled={!query.trim()} className="w-full" size="lg">
                    <Search className="h-4 w-4 mr-2" />
                    Generate Research Report
                  </Button>
                </CardContent>
              </Card>

              {/* Suggested Topics */}
              <div className="grid md:grid-cols-2 gap-8">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Lightbulb className="h-5 w-5 mr-2" />
                      Suggested Topics
                    </CardTitle>
                    <CardDescription>Popular research areas to get you started</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {suggestedQueries.map((suggestion, index) => (
                        <button
                          key={index}
                          onClick={() => handleTopicClick(suggestion)}
                          className="w-full text-left p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                        >
                          <p className="text-sm text-foreground">{suggestion}</p>
                        </button>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <TrendingUp className="h-5 w-5 mr-2" />
                      Trending Topics
                    </CardTitle>
                    <CardDescription>What others are researching this week</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {popularTopics.length > 0 ? (
                      <div className="space-y-3">
                        {popularTopics.map((topic, index) => (
                          <button
                            key={topic.topic}
                            onClick={() => handleTopicClick(topic.topic)}
                            className="w-full flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                          >
                            <div className="flex items-center space-x-2">
                              <span className="text-sm font-medium text-muted-foreground">#{index + 1}</span>
                              <span className="text-sm text-foreground capitalize">{topic.topic}</span>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {topic.count}
                            </Badge>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">Loading trending topics...</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </>
          ) : (
            /* Generation Progress */
            <Card>
              <CardHeader className="text-center">
                <CardTitle className="flex items-center justify-center">
                  <Loader2 className="h-5 w-5 mr-2 animate-spin text-primary" />
                  Generating Your Research Report
                </CardTitle>
                <CardDescription>This may take a few moments while we analyze and compile your report</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="text-muted-foreground">{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>

                {/* Current Topic */}
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <h3 className="font-medium text-foreground mb-2">Researching:</h3>
                  <p className="text-sm text-muted-foreground italic">"{query}"</p>
                </div>

                {/* Generation Steps */}
                <div className="space-y-4">
                  {GENERATION_STEPS.map((step, index) => {
                    const isActive = currentStep === index + 1
                    const isCompleted = currentStep > index + 1
                    const isPending = currentStep < index + 1

                    return (
                      <div
                        key={step.id}
                        className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                          isActive
                            ? "bg-primary/10 border border-primary/20"
                            : isCompleted
                              ? "bg-muted/30"
                              : "bg-background"
                        }`}
                      >
                        <div className="flex-shrink-0">
                          {isCompleted ? (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          ) : isActive ? (
                            <Loader2 className="h-5 w-5 animate-spin text-primary" />
                          ) : (
                            <div className="w-5 h-5 rounded-full border-2 border-muted-foreground/30" />
                          )}
                        </div>
                        <div className="flex-1">
                          <h4
                            className={`font-medium ${
                              isActive ? "text-primary" : isCompleted ? "text-foreground" : "text-muted-foreground"
                            }`}
                          >
                            {step.name}
                          </h4>
                          <p
                            className={`text-sm ${
                              isActive
                                ? "text-primary/80"
                                : isCompleted
                                  ? "text-muted-foreground"
                                  : "text-muted-foreground/60"
                            }`}
                          >
                            {step.description}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {currentStep >= GENERATION_STEPS.length && (
                  <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                    <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <h3 className="font-medium text-green-800 dark:text-green-200 mb-1">
                      Report Generated Successfully!
                    </h3>
                    <p className="text-sm text-green-600 dark:text-green-300">Redirecting to your new report...</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </AuthGuard>
  )
}

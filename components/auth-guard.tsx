"use client"

import type React from "react"
import { useAuth } from "../src/context/AuthContext"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"

interface AuthGuardProps {
  children: React.ReactNode
  requireAuth?: boolean
}

export function AuthGuard({ children, requireAuth = true }: AuthGuardProps) {
  const { token, loading } = useAuth()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted && !loading) {
      if (requireAuth && !token) {
        router.push("/login")
      } else if (!requireAuth && token) {
        router.push("/dashboard")
      }
    }
  }, [token, loading, requireAuth, router, mounted])

 // Show enhanced loader during initial states
  if (!mounted || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center space-y-6">
          <div className="relative">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
              <div className="animate-pulse h-4 w-4 bg-primary rounded-full"></div>
            </div>
          </div>
          <div className="text-center space-y-2">
            <p className="text-lg font-medium text-foreground">Loading your dashboard</p>
            <p className="text-sm text-muted-foreground">Please wait while we prepare everything</p>
          </div>
        </div>
      </div>
    )
  }

  // Check auth requirements after component is mounted
  if (requireAuth && !token) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="text-muted-foreground">Redirecting to login...</span>
        </div>
      </div>
    )
  }

  if (!requireAuth && token) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="text-muted-foreground">Redirecting to dashboard...</span>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
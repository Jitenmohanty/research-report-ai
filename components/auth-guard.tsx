"use client"

import type React from "react"

import { useAuth } from "../src/context/AuthContext"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Loader2 } from "lucide-react"

interface AuthGuardProps {
  children: React.ReactNode
  requireAuth?: boolean
}

export function AuthGuard({ children, requireAuth = true }: AuthGuardProps) {
  const { token, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      if (requireAuth && !token) {
        router.push("/login")
      } else if (!requireAuth && token) {
        router.push("/dashboard")
      }
    }
  }, [token, loading, requireAuth, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="text-muted-foreground">Loading...</span>
        </div>
      </div>
    )
  }

  if (requireAuth && !token) {
    return null
  }

  if (!requireAuth && token) {
    return null
  }

  return <>{children}</>
}

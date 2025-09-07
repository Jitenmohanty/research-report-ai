"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import type { UserResponse } from "../types/api"
import * as api from "../lib/api"

type AuthState = {
  token: string | null
  user: UserResponse | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  register: (payload: { email: string; username: string; password: string }) => Promise<void>
}

const AuthContext = createContext<AuthState | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(null) // Initialize as null
  const [user, setUser] = useState<UserResponse | null>(null)
  const [loading, setLoading] = useState<boolean>(true) // Start with true
  const [mounted, setMounted] = useState(false)

  // Handle mounting and localStorage access
  useEffect(() => {
    setMounted(true)
    const savedToken = localStorage.getItem("authToken")
    if (savedToken) {
      setToken(savedToken)
      // You might want to validate the token or fetch user data here
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    if (mounted) {
      if (token) {
        localStorage.setItem("authToken", token)
      } else {
        localStorage.removeItem("authToken")
      }
    }
  }, [token, mounted])

  // Don't render anything until mounted to prevent hydration issues
  if (!mounted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="text-sm text-muted-foreground">Initializing...</p>
        </div>
      </div>
    )
  }

  async function login(email: string, password: string) {
    setLoading(true)
    try {
      const tokenResponse = await api.login({ email, password })
      setToken(tokenResponse.access_token)
      const profile = await api.getProfile(tokenResponse.access_token)
      setUser(profile)
    } finally {
      setLoading(false)
    }
  }

  function logout() {
    setToken(null)
    setUser(null)
  }

  async function register(payload: { email: string; username: string; password: string }) {
    setLoading(true)
    try {
      const userResponse = await api.register(payload)
      setUser(userResponse)
      // Auto-login after successful registration
      await login(payload.email, payload.password)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthContext.Provider value={{ token, user, loading, login, logout, register }}>{children}</AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}

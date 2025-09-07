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
  const [token, setToken] = useState<string | null>(() =>
    typeof window !== "undefined" ? localStorage.getItem("authToken") : null,
  )
  const [user, setUser] = useState<UserResponse | null>(null)
  const [loading, setLoading] = useState<boolean>(false)

  useEffect(() => {
    if (token) {
      localStorage.setItem("authToken", token)
    } else {
      localStorage.removeItem("authToken")
    }
  }, [token])

  async function login(email: string, password: string) {
    setLoading(true)
    try {
      const tokenResponse = await api.login({ email, password })
      setToken(tokenResponse.access_token)
      // In a real app, you might decode the JWT or fetch user profile
      setUser({ id: 1, email, username: email.split("@")[0], created_at: new Date().toISOString() })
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

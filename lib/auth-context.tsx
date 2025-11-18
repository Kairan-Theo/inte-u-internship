"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { auth } from "./firebase"
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from "firebase/auth"

export type UserRole = "student" | "company"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  avatar?: string
  isPremium?: boolean
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string, role: UserRole) => Promise<void>
  signup: (email: string, password: string, name: string, role: UserRole) => Promise<void>
  logout: () => void
  setPremium: (value: boolean) => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Listen to Firebase user's state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const storedUser = JSON.parse(localStorage.getItem("inteu_user") || "{}")

        setUser({
          id: firebaseUser.uid,
          email: firebaseUser.email!,
          name: storedUser?.name || firebaseUser.displayName || "",
          role: storedUser?.role || "student",
          avatar: storedUser?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${firebaseUser.email}`,
          isPremium: !!storedUser?.isPremium,
        })
      } else {
        setUser(null)
      }
      setIsLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const login = async (email: string, password: string, role: UserRole) => {
    setIsLoading(true)
    const res = await signInWithEmailAndPassword(auth, email, password)

    const loggedUser: User = {
      id: res.user.uid,
      email,
      name: res.user.displayName || email.split("@")[0],
      role,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
      isPremium: false,
    }

    localStorage.setItem("inteu_user", JSON.stringify(loggedUser))
    setUser(loggedUser)
    setIsLoading(false)
  }

  const signup = async (email: string, password: string, name: string, role: UserRole) => {
    setIsLoading(true)
    const res = await createUserWithEmailAndPassword(auth, email, password)

    // Optional: store name inside Firebase user profile
    await updateProfile(res.user, { displayName: name })

    const newUser: User = {
      id: res.user.uid,
      email,
      name,
      role,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
      isPremium: false,
    }

    localStorage.setItem("inteu_user", JSON.stringify(newUser))
    setUser(newUser)
    setIsLoading(false)
  }

  const logout = () => {
    signOut(auth)
    setUser(null)
    localStorage.removeItem("inteu_user")
  }

  const setPremium = (value: boolean) => {
    setUser((prev) => (prev ? { ...prev, isPremium: value } : prev))
    const stored = JSON.parse(localStorage.getItem("inteu_user") || "{}")
    localStorage.setItem("inteu_user", JSON.stringify({ ...stored, isPremium: value }))
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, setPremium, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within an AuthProvider")
  return context
}
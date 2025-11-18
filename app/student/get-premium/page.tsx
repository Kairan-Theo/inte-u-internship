"use client"

import { useEffect, useState } from "react"
import { Header } from "@/components/header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { Check, Star } from "lucide-react"

type Plan = {
  id: string
  name: string
  priceLabel: string
  description: string
  features: string[]
  isFree?: boolean
}

export default function GetPremiumStudentPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [selectedPlan, setSelectedPlan] = useState<string>("free")

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push("/login")
        return
      }
      if (user.role !== "student") {
        router.push("/")
        return
      }
      if (user.isPremium) {
        router.push("/interview-practice")
      }
    }
  }, [user, isLoading, router])

  if (isLoading || !user) return null

  const plans: Plan[] = [
    {
      id: "free",
      name: "Free",
      priceLabel: "0 THB",
      description: "Basic access to browse jobs and manage applications.",
      features: ["Browse jobs", "Apply to internships", "Community access"],
      isFree: true,
    },
    {
      id: "premium",
      name: "Premium",
      priceLabel: "299 THB / month",
      description: "Unlock interview practice and advanced career features.",
      features: [
        "AI interview practice",
        "Priority recommendations",
        "Advanced application insights",
      ],
    },
  ]

  const handleChoose = (planId: string) => {
    setSelectedPlan(planId)
    if (planId === "free") {
      router.push("/student/dashboard")
      return
    }
    if (planId === "premium") {
      router.push("/student/checkout?plan=premium")
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-8 max-w-5xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Get Premium</h1>
              <p className="text-muted-foreground">
                Upgrade to access interview practice and advanced tools.
              </p>
            </div>
            <Badge variant="secondary" className="gap-1">
              <Star className="h-3 w-3" />
              Student
            </Badge>
          </div>

          <div className="grid sm:grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {plans.map((plan) => {
              const isSelected = selectedPlan === plan.id
              return (
                <Card
                  key={plan.id}
                  className={
                    "p-4 transition-shadow hover:shadow-lg " +
                    (isSelected ? "border-2 border-primary" : "border")
                  }
                  onClick={() => setSelectedPlan(plan.id)}
                >
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>{plan.name}</span>
                      {!plan.isFree && isSelected && <Badge>Selected</Badge>}
                    </CardTitle>
                    <CardDescription>{plan.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-2xl font-bold">{plan.priceLabel}</div>
                    <ul className="space-y-2">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-2 text-sm">
                          <Check className="h-4 w-4 text-primary" /> {f}
                        </li>
                      ))}
                    </ul>
                    <Button className="w-full" onClick={() => handleChoose(plan.id)}>
                      {plan.isFree ? "Continue Free" : "Upgrade to Premium"}
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </main>
    </div>
  )
}
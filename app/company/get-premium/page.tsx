"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { CompanyHeader } from "@/components/company_header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { Check, Eye } from "lucide-react"

type Plan = {
    id: string
    name: string
    priceLabel: string
    description: string
    features: string[]
    isFree?: boolean
}

export default function GetPremiumPage() {
    const { user, isLoading } = useAuth()
    const router = useRouter()
    const [selectedPlan, setSelectedPlan] = useState<string>("free")
    const [positiveReviews, setPositiveReviews] = useState<number>(25) //one negative to show restriction

    useEffect(() => {
        if (!isLoading && (!user || user.role !== "company")) {
            router.push("/login")
        }
    }, [user, isLoading, router])

    if (isLoading || !user) {
        return null
    }

    const plans: Plan[] = [
        {
            id: "free",
            name: "Free",
            priceLabel: "0 THB",
            description: "Basic access to post 5 internship and receive applications.",
            features: ["Post 5 active job", "Basic applicant management", "Community support"],
            isFree: true
        },
        {
            id: "premium",
            name: "Premium",
            priceLabel: "5,000 THB / month",
            description: "Get verified and access advanced features.",
            features: ["Post unlimited jobs", "Advanced analytics", "Priority support"]
        }
    ]

    const handleChoose = (planId: string) => {
        setSelectedPlan(planId)
        if (planId === "free") {
            alert("Free plan activated. You can now post one internship.")
            router.push("/company/dashboard")
            return
        }

        // Check for positive reviews before proceeding to checkout for Premium
        if (planId === "premium") {
            if (positiveReviews < 30) {
                alert("You do not have enough positive reviews to get verified.");
                return;
            }
            alert(`Selected plan: ${planId}. Redirecting to checkout...`)
            router.push("/company/checkout?plan=" + planId)
        }
    }

    return (
        <div className="min-h-screen flex flex-col">
            <CompanyHeader />

            <main className="flex-1 bg-muted/30">
                <div className="container mx-auto px-4 py-8 max-w-5xl">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h1 className="text-3xl font-bold mb-2">Get Premium</h1>
                            <p className="text-muted-foreground">Choose a plan to boost your internship listings and find better candidates.</p>
                        </div>
                        <Button variant="outline" onClick={() => {}}>
                            <Eye className="h-4 w-4 mr-2" />
                            Preview
                        </Button>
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
                                    <CardHeader className="p-0 mb-3">
                                        <div className="flex items-center justify-between">
                                            <CardTitle className="text-lg">{plan.name}</CardTitle>
                                            {plan.isFree ? (
                                                <Badge variant="secondary">Free</Badge>
                                            ) : null}
                                        </div>
                                        <CardDescription className="mt-2 text-sm">{plan.description}</CardDescription>
                                    </CardHeader>

                                    <CardContent className="p-0 space-y-3">
                                        <div className="text-2xl font-semibold">{plan.priceLabel}</div>

                                        <ul className="space-y-2">
                                            {plan.features.map((f) => (
                                                <li key={f} className="flex items-center text-sm text-muted-foreground">
                                                    <Check className="h-4 w-4 mr-2 text-green-500" />
                                                    {f}
                                                </li>
                                            ))}
                                        </ul>

                                        <div className="pt-4">
                                            <Button
                                                className="w-full"
                                                variant={plan.isFree ? "outline" : isSelected ? "default" : "secondary"}
                                                onClick={() => handleChoose(plan.id)}
                                            >
                                                {plan.isFree ? "Activate Free" : isSelected ? "Proceed to Checkout" : "Choose"}
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Plan Details</CardTitle>
                            <CardDescription>Selected: {plans.find((p) => p.id === selectedPlan)?.name}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground mb-4">
                                You can switch plans at any time. Paid plans are billed monthly and include higher visibility and
                                advanced tools to help you attract top interns.
                            </p>

                            <div className="flex justify-end gap-3">
                                <Button variant="outline" onClick={() => router.back()}>
                                    Cancel
                                </Button>
                                <Button onClick={() => handleChoose(selectedPlan)}>
                                    {selectedPlan === "free" ? "Activate Free" : "Proceed"}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    )
}

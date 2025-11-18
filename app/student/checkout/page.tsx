"use client"

import { useEffect, useState } from "react"
import { Header } from "@/components/header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth-context"
import { saveUserProfile } from "@/lib/firebase"
import { useRouter } from "next/navigation"
import { CreditCard, QrCode, CheckCircle2 } from "lucide-react"

export default function StudentCheckoutPage() {
  const { user, isLoading, setPremium } = useAuth()
  const router = useRouter()
  const [method, setMethod] = useState<"card" | "promptpay">("card")
  const [processing, setProcessing] = useState(false)
  const [success, setSuccess] = useState(false)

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

  const pay = async () => {
    setProcessing(true)
    await new Promise((r) => setTimeout(r, 1500))
    try {
      await saveUserProfile(user.id, { isPremium: true })
    } catch {}
    setPremium(true)
    setSuccess(true)
    await new Promise((r) => setTimeout(r, 1000))
    router.push("/interview-practice")
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-8 max-w-3xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Upgrade to Premium</h1>
              <p className="text-muted-foreground">299 THB / month</p>
            </div>
            <Badge variant="secondary">Student</Badge>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Payment Method</CardTitle>
                <CardDescription>Select one method and complete the demo payment</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Button
                    variant={method === "card" ? "default" : "outline"}
                    onClick={() => setMethod("card")}
                  >
                    <CreditCard className="h-4 w-4 mr-2" /> Credit Card
                  </Button>
                  <Button
                    variant={method === "promptpay" ? "default" : "outline"}
                    onClick={() => setMethod("promptpay")}
                  >
                    <QrCode className="h-4 w-4 mr-2" /> PromptPay
                  </Button>
                </div>

                {method === "card" ? (
                  <div className="space-y-3">
                    <Input placeholder="Card Number" />
                    <div className="grid grid-cols-2 gap-3">
                      <Input placeholder="MM/YY" />
                      <Input placeholder="CVC" />
                    </div>
                    <Input placeholder="Name on Card" />
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="w-full h-40 rounded border bg-muted/30 flex items-center justify-center">
                      <div className="text-center">
                        <QrCode className="h-8 w-8 mx-auto mb-2" />
                        <p className="text-sm">Scan with your banking app</p>
                      </div>
                    </div>
                  </div>
                )}

                <Button className="w-full" onClick={pay} disabled={processing}>
                  {processing ? "Processing…" : "Pay 299 THB"}
                </Button>

                {success && (
                  <div className="flex items-center gap-2 text-green-600 text-sm mt-2">
                    <CheckCircle2 className="h-4 w-4" /> Payment successful. Enabling Premium…
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Premium Benefits</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <ul className="list-disc pl-5 space-y-1">
                  <li>AI Interview Practice</li>
                  <li>Priority job recommendations</li>
                  <li>Advanced application insights</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
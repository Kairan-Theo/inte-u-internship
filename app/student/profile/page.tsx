"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { getUserProfile, saveUserProfile, uploadAvatar } from "@/lib/firebase"
import { Header } from "@/components/header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Switch } from "@/components/ui/switch"
import { Upload, Save, Lock, Bell, Star } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

export default function StudentProfile() {
  const { user, isLoading, setPremium } = useAuth()
  const router = useRouter()
  const [profile, setProfile] = useState<any>(null)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)

  // Redirect if not logged in or not a student
  useEffect(() => {
    if (!isLoading && (!user || user.role !== "student")) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  // Load Firestore profile
  useEffect(() => {
    if (user) {
      getUserProfile(user.id)
        .then((data) => {
          if (data) setProfile(data)
          else
            setProfile({
              firstName: "",
              lastName: "",
              phone: "",
              university: "",
              major: "",
              year: "",
              bio: "",
            }) // initialize empty profile
        })
        .catch((err) => {
          console.error("Failed to load profile:", err)
          setProfile({
            firstName: "",
            lastName: "",
            phone: "",
            university: "",
            major: "",
            year: "",
            bio: "",
          }) // fallback
        })
    }
  }, [user])

  if (isLoading || !user || !profile)
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Loading profile...</p>
      </div>
    )

  const handleSave = async () => {
    setLoading(true)
    try {
      let avatarURL = profile.avatar || user.avatar
      if (avatarFile && user) {
        avatarURL = await uploadAvatar(user.id, avatarFile)
      }
      await saveUserProfile(user.id, { ...profile, avatar: avatarURL, role: "student" })
      alert("Profile updated successfully!")
      setProfile({ ...profile, avatar: avatarURL })
    } catch (err: any) {
      alert(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleRemovePremium = async () => {
    if (!user) return
    setLoading(true)
    try {
      await saveUserProfile(user.id, { isPremium: false })
      setPremium(false)
      setProfile({ ...profile, isPremium: false })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold">Profile Settings</h1>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">User Status:</span>
              <span className={`px-2 py-1 rounded text-xs font-medium ${profile.isPremium || user.isPremium ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>
                {profile.isPremium || user.isPremium ? "Premium" : "Free"}
              </span>
            </div>
          </div>

          <Card className={`${profile.isPremium || user.isPremium ? "border-primary/40" : "border-dashed"} mb-8`}>
            <CardContent className="pt-6 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Badge variant={profile.isPremium || user.isPremium ? "secondary" : "outline"} className="gap-1">
                  {profile.isPremium || user.isPremium ? <Star className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                  {profile.isPremium || user.isPremium ? "Premium" : "Free"}
                </Badge>
                <p className="text-sm text-muted-foreground">
                  {profile.isPremium || user.isPremium
                    ? "Access to interview practice and advanced career tools"
                    : "Upgrade to unlock interview practice and application insights"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {profile.isPremium || user.isPremium ? (
                  <>
                    <Button variant="outline" asChild>
                      <Link href="/interview-practice">Start Interview</Link>
                    </Button>
                    <Button variant="destructive" onClick={handleRemovePremium} disabled={loading}>
                      Remove Premium
                    </Button>
                  </>
                ) : (
                  <Button asChild>
                    <Link href="/student/checkout">Upgrade</Link>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="personal" className="space-y-6">
            <TabsList>
              <TabsTrigger value="personal">Personal Info</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
              <TabsTrigger value="notifications">Notifications</TabsTrigger>
            </TabsList>

            {/* Personal Info */}
            <TabsContent value="personal">
              <Card>
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                  <CardDescription>Update your personal details and profile picture</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Avatar */}
                  <div className="flex items-center gap-6">
                    <Avatar className="h-24 w-24">
                      <AvatarImage src={profile.avatar || user.avatar || "/placeholder.svg"} />
                      <AvatarFallback className="text-2xl">{user.name.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                      />
                      <p className="text-sm text-muted-foreground mt-2">JPG, PNG or GIF. Max size 2MB.</p>
                    </div>
                  </div>

                  {/* Form Fields */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        value={profile.firstName || ""}
                        onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        value={profile.lastName || ""}
                        onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" value={profile.email || user.email} disabled />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      value={profile.phone || ""}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="university">University</Label>
                    <Input
                      id="university"
                      value={profile.university || ""}
                      onChange={(e) => setProfile({ ...profile, university: e.target.value })}
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="major">Major</Label>
                      <Input
                        id="major"
                        value={profile.major || ""}
                        onChange={(e) => setProfile({ ...profile, major: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="year">Year of Study</Label>
                      <Input
                        id="year"
                        type="number"
                        min={1}
                        max={6}
                        value={profile.year || ""}
                        onChange={(e) => setProfile({ ...profile, year: Number(e.target.value) })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      rows={4}
                      value={profile.bio || ""}
                      onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                    />
                  </div>

                  <div className="flex justify-end">
                    <Button onClick={handleSave} disabled={loading}>
                      <Save className="h-4 w-4 mr-2" />
                      {loading ? "Saving..." : "Save Changes"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Security */}
            <TabsContent value="security">
              <Card>
                <CardHeader>
                  <CardTitle>Security Settings</CardTitle>
                  <CardDescription>Manage your password and security preferences</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword">Current Password</Label>
                    <Input id="currentPassword" type="password" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="newPassword">New Password</Label>
                    <Input id="newPassword" type="password" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm New Password</Label>
                    <Input id="confirmPassword" type="password" />
                  </div>

                  <div className="flex justify-end">
                    <Button>
                      <Lock className="h-4 w-4 mr-2" />
                      Update Password
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notifications */}
            <TabsContent value="notifications">
              <Card>
                <CardHeader>
                  <CardTitle>Notification Preferences</CardTitle>
                  <CardDescription>Choose what updates you want to receive</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {["Job Recommendations", "Application Updates", "Messages", "Profile Views", "Marketing Emails"].map((label, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>{label}</Label>
                        <p className="text-sm text-muted-foreground">
                          {label === "Job Recommendations"
                            ? "Get notified about jobs matching your profile"
                            : label === "Application Updates"
                            ? "Updates on your job applications"
                            : label === "Messages"
                            ? "New messages from recruiters"
                            : label === "Profile Views"
                            ? "When companies view your profile"
                            : "Tips, news, and platform updates"}
                        </p>
                      </div>
                      <Switch defaultChecked={i < 3} />
                    </div>
                  ))}

                  <div className="flex justify-end">
                    <Button>
                      <Bell className="h-4 w-4 mr-2" />
                      Save Preferences
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}

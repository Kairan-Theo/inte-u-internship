"use client"

import { Header } from "@/components/header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import Link from "next/link"
import {
  Briefcase,
  FileText,
  MessageSquare,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  Edit,
  Plus,
  Award,
  BookOpen,
  Target,
} from "lucide-react"
import { useState } from "react"
import { db } from "@/lib/firebase"
import { getUserProfile } from "@/lib/firebase"
import { collection, getDocs, query, where, doc, getDoc } from "firebase/firestore"

export default function StudentDashboard() {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  // Always declare hooks at the top
  const [appliedJobs, setAppliedJobs] = useState<any[]>([])
  const [loadingJobs, setLoadingJobs] = useState(true)

  const [savedJobs, setSavedJobs] = useState<any[]>([])
  const [loadingSaved, setLoadingSaved] = useState(true)

  const [profile, setProfile] = useState<any>({})
  const [completion, setCompletion] = useState(0)

  const profileSections = [
  { key: "firstName", label: "Basic Info" },
  { key: "lastName", label: "Basic Info" },
  { key: "phone", label: "Basic Info" },
  { key: "university", label: "Education" },
  { key: "major", label: "Education" },
  { key: "year", label: "Education" },
  { key: "bio", label: "Bio" },
  { key: "avatar", label: "Profile Picture" },
  // later maybe no scopecreed fn
  ]

  const calculateCompletion = (profileData: any) => {
    const total = profileSections.length
    const completed = profileSections.filter((s) => {
      if (s.key === "avatar") return !!profileData?.avatar
      return !!profileData?.[s.key] && profileData[s.key] !== ""
    }).length
    return Math.round((completed / total) * 100)
  }

  // Fetch profile
  useEffect(() => {
    if (!user) return
    getUserProfile(user.id)
      .then((data) => {
        if (data) {
          setProfile(data)
          setCompletion(calculateCompletion(data))
        }
      })
      .catch((err) => console.error("Failed to fetch profile:", err))
  }, [user])

  // Fetch applied jobs
  useEffect(() => {
    if (!user) return

  const fetchAppliedJobs = async () => {
    setLoadingJobs(true)
    try {
      const jobsSnapshot = await getDocs(collection(db, "jobs"))
      const jobs: any[] = []

      for (const jobDoc of jobsSnapshot.docs) {
        // Check if this job contains the logged-in student as an applicant
        const applicantRef = doc(db, "jobs", jobDoc.id, "applicants", user.id)
        const applicantSnap = await getDoc(applicantRef)

        if (applicantSnap.exists()) {
          const jobData = jobDoc.data()
          const applicantData = applicantSnap.data()

          jobs.push({
            id: jobDoc.id,
            title: jobData.title,
            company: jobData.company,

            //either use real status or in review for those that doesn't have a status yet
            status: applicantData.status || "In Review",

            appliedDate: applicantData.appliedAt?.toDate(),
          })
        }
      }

      setAppliedJobs(jobs)
    } catch (err) {
      console.error("Failed to fetch applied jobs", err)
    } finally {
      setLoadingJobs(false)
    }
  }

    fetchAppliedJobs()
  }, [user])

  //saved jobs
  useEffect(() => {
    if (!user?.id) return

    const fetchSavedJobs = async () => {
      setLoadingSaved(true)
      try {
        // Get saved job references
        const savedJobsCol = collection(db, "users", user.id, "savedJobs")
        const savedSnapshot = await getDocs(savedJobsCol)
        
        // Fetch actual job data
        const jobPromises = savedSnapshot.docs.map(async (savedDoc) => {  // <-- Changed from 'doc' to 'savedDoc'
          const jobId = savedDoc.data().jobId || savedDoc.id
          const jobRef = doc(db, "jobs", jobId)  // <-- Now 'doc' refers to the Firestore function
          const jobSnap = await getDoc(jobRef)
          
          if (jobSnap.exists()) {
            return {
              id: jobSnap.id,
              ...jobSnap.data(),
              savedAt: savedDoc.data().savedAt, // Keep the saved timestamp
            }
          }
          return null
        })
        
        const jobs = (await Promise.all(jobPromises)).filter(job => job !== null)
        setSavedJobs(jobs)
      } catch (err) {
        console.error("Failed to fetch saved jobs", err)
        setSavedJobs([])
      } finally {
        setLoadingSaved(false)
      }
    }

    fetchSavedJobs()
  }, [user?.id])

  if (isLoading || !user) return null


  const stats = [
    { label: "Applications", value: appliedJobs.length.toString(), icon: FileText, color: "text-blue-600" },
    { label: "In Review", value: appliedJobs.length.toString(), icon: Clock, color: "text-yellow-600" },
    { label: "Interviews", value: appliedJobs.length.toString(), icon: MessageSquare, color: "text-purple-600" },
    { label: "Profile Views", value: "48", icon: Eye, color: "text-green-600" },
  ]

  const recommendations = [
    { id: "7", title: "Full Stack Developer Intern", company: "StartUp Inc.", match: 95 },
    { id: "8", title: "React Developer Intern", company: "Tech Solutions", match: 92 },
    { id: "9", title: "Software Engineer Intern", company: "Cloud Systems", match: 88 },
  ]

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Welcome back, {user.name}!</h1>
            <p className="text-muted-foreground">Here's what's happening with your internship search</p>
          </div>

          {/* Stats Grid */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            {stats.map((stat) => (
              <Card key={stat.label}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-2">
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                    <span className={`text-2xl font-bold ${stat.color}`}>{stat.value}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Profile Completion Card */}
          <Card className="mb-8">
            <CardHeader className="flex items-center justify-between">
              <div>
                <CardTitle>Complete Your Profile</CardTitle>
                <CardDescription>
                  A complete profile helps you stand out to employers
                </CardDescription>
              </div>
              <Button asChild size="sm">
                <Link href="/student/profile">
                  <Edit className="h-4 w-4 mr-1" />
                  Edit Profile
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Profile Completion</span>
                    <span className="text-sm font-medium text-primary">{completion}%</span>
                  </div>
                  <Progress value={completion} />
                </div>

                <div className="flex flex-wrap gap-2">
                  {profileSections.map((section) => (
                    <Badge key={section.key} variant="outline" className="gap-1">
                      {profile[section.key] ? (
                        <CheckCircle2 className="h-3 w-3 text-green-600" />
                      ) : (
                        <XCircle className="h-3 w-3 text-red-600" />
                      )}
                      {section.label}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Main Content Tabs */}
          <Tabs defaultValue="applications" className="space-y-6">
            <TabsList>
              <TabsTrigger value="applications">My Applications</TabsTrigger>
              <TabsTrigger value="saved">Saved Jobs</TabsTrigger>
              <TabsTrigger value="recommended">Recommended</TabsTrigger>
            </TabsList>

            <TabsContent value="applications" className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Recent Applications</h2>
                <Button variant="outline" asChild>
                  <Link href="/jobs">
                    <Plus className="h-4 w-4 mr-2" />
                    Apply to Jobs
                  </Link>
                </Button>
              </div>

            {loadingJobs ? (
              <p>Loading your applications...</p>
            ) : appliedJobs.length === 0 ? (
              <p>You haven't applied to any jobs yet.</p>
            ) : (
              appliedJobs.map((app) => (
                <Card key={app.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">{app.title}</h3>
                          <div className="flex items-center gap-2">
                            <div className={`h-2 w-2 rounded-full bg-yellow-500`} />
                            <span className="text-sm font-medium">{app.status}</span>
                          </div>
                        </div>
                        <p className="text-muted-foreground mb-2">{app.company}</p>
                        <p className="text-sm text-muted-foreground">
                          Applied on{" "}
                          {new Date(app.appliedDate).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </p>
                      </div>
                      <Button size="sm" onClick={() => router.push(`/jobs/${app.id}`)}>
                        View
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
            </TabsContent>

            <TabsContent value="saved" className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Saved Jobs</h2>
                <Button variant="outline" asChild>
                  <Link href="/jobs">Browse More Jobs</Link>
                </Button>
              </div>

              {loadingSaved ? (
                <p>Loading saved jobs...</p>
              ) : savedJobs.length === 0 ? (
                <p>You haven't saved any jobs yet.</p>
              ) : (
                savedJobs.map((job) => (
                  <Card key={job.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg mb-2">{job.title}</h3>
                          <p className="text-muted-foreground mb-1">{job.company}</p>
                          <p className="text-sm text-muted-foreground">{job.location || "Unknown"}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => router.push(`/jobs/${job.id}`)}>
                            View</Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            <TabsContent value="recommended" className="space-y-4">
              <div className="mb-4">
                <h2 className="text-xl font-semibold mb-2">Jobs Matching Your Profile</h2>
                <p className="text-muted-foreground">Based on your skills, experience, and preferences</p>
              </div>

              {recommendations.map((job) => (
                <Card key={job.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">{job.title}</h3>
                          <Badge variant="secondary" className="gap-1">
                            <Target className="h-3 w-3" />
                            {job.match}% Match
                          </Badge>
                        </div>
                        <p className="text-muted-foreground">{job.company}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm">Apply</Button>
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/jobs/${job.id}`}>View</Link>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
          </Tabs>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-3 gap-6 mt-8">
            <Card className="hover:border-primary/50 transition-colors cursor-pointer">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <Briefcase className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">Build Portfolio</h3>
                  <p className="text-sm text-muted-foreground mb-4">Showcase your projects and achievements</p>
                  <Button variant="outline" asChild className="w-full bg-transparent">
                    <Link href="/student/portfolio">Create Portfolio</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:border-primary/50 transition-colors cursor-pointer">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center">
                  <div className="h-12 w-12 rounded-full bg-secondary/10 flex items-center justify-center mb-4">
                    <BookOpen className="h-6 w-6 text-secondary" />
                  </div>
                  <h3 className="font-semibold mb-2">Career Resources</h3>
                  <p className="text-sm text-muted-foreground mb-4">Tips and guides for your internship search</p>
                  <Button variant="outline" asChild className="w-full bg-transparent">
                    <Link href="/resources">Browse Resources</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:border-primary/50 transition-colors cursor-pointer">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <Award className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">Skill Assessment</h3>
                  <p className="text-sm text-muted-foreground mb-4">Test your skills and earn certificates</p>
                  <Button variant="outline" className="w-full bg-transparent">
                    Take Assessment
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

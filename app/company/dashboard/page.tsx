"use client"

import { CompanyHeader } from "@/components/company_header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import Link from "next/link"
import { Briefcase, Users, Eye, TrendingUp, Plus, Edit, Trash2, Clock, CheckCircle } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { db } from "@/lib/firebase"
import { collection, getDocs, query, where, onSnapshot } from "firebase/firestore"


export default function CompanyDashboard() {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  const [jobs, setJobs] = useState<any[]>([])
  const [loadingJobs, setLoadingJobs] = useState(true)

  const [recentApplications, setRecentApplications] = useState<any[]>([])
  const [loadingApplications, setLoadingApplications] = useState(true)
  // Redirect if not a company
  useEffect(() => {
    if (!isLoading && (!user || user.role !== "company")) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  // Subscribe to company jobs and applicant counts in real-time
  useEffect(() => {
    if (!user) return
    setLoadingJobs(true)
    const q = query(collection(db, "jobs"), where("companyId", "==", user.id))
    const unsub = onSnapshot(q, async (jobsSnapshot) => {
      try {
        const companyJobs: any[] = []
        for (const jobDoc of jobsSnapshot.docs) {
          const jobData = jobDoc.data()
          const applicantsSnapshot = await getDocs(collection(db, "jobs", jobDoc.id, "applicants"))
          companyJobs.push({ id: jobDoc.id, ...jobData, applications: applicantsSnapshot.size })
        }
        setJobs(companyJobs)
      } catch (err) {
        console.error("Failed to fetch applicants for jobs", err)
      } finally {
        setLoadingJobs(false)
      }
    }, (err) => {
      console.error("Failed to subscribe to company jobs", err)
      setLoadingJobs(false)
    })
    return () => unsub()
  }, [user])

    useEffect(() => {
    if (!user) return

    const fetchRecentApplications = async () => {
      setLoadingApplications(true)
      try {
        const applications: any[] = []

        for (const job of jobs) {
          const applicantsSnapshot = await getDocs(collection(db, "jobs", job.id, "applicants"))
          
          applicantsSnapshot.docs.forEach((doc) => {
            const data = doc.data()
            applications.push({
              id: doc.id,
              candidateName: data.name,
              jobTitle: job.title,
              appliedDate: data.appliedAt?.toDate() || new Date(),
              status: data.status || "Under Review",
              avatar: data.avatar || data.name?.slice(0, 2).toUpperCase() || "NA",
              jobId: job.id,
            })
          })
        }

        // Sort by appliedDate descending, latest first
        applications.sort((a, b) => b.appliedDate - a.appliedDate)
        
        // Keep only latest 10 applications
        setRecentApplications(applications.slice(0, 10))
      } catch (err) {
        console.error("Failed to fetch recent applications", err)
        setRecentApplications([])
      } finally {
        setLoadingApplications(false)
      }
    }

    fetchRecentApplications()
  }, [jobs, user])

  //total applicant compute
  const totalApplications = jobs.reduce((acc, job) => acc + (job.applications || 0), 0)
  const totalRatingSum = jobs.reduce((acc, job) => acc + (Number(job.ratingSum) || 0), 0)
  const totalRatingCount = jobs.reduce((acc, job) => acc + (Number(job.ratingCount) || 0), 0)
  const companyRatingAvg = totalRatingCount > 0 ? totalRatingSum / totalRatingCount : 0

  const stats = [
    { label: "Active Jobs", value: jobs.length.toString(), icon: Briefcase, color: "text-blue-600" },
    { label: "Total Applications", value: totalApplications.toString(), icon: Users, color: "text-green-600" },
    { label: "Company Rating", value: `${companyRatingAvg.toFixed(1)} (${totalRatingCount})`, icon: TrendingUp, color: "text-orange-600" },
    { label: "Profile Views", value: totalApplications.toString(), icon: Eye, color: "text-purple-600" },
    { label: "Hired", value: totalApplications.toString(), icon: CheckCircle, color: "text-teal-600" },
  ]

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Under Review":
        return "bg-yellow-500"
      case "Shortlisted":
        return "bg-blue-500"
      case "Interview Scheduled":
        return "bg-purple-500"
      case "Accepted":
        return "bg-green-500"
      case "Rejected":
        return "bg-red-500"
      default:
        return "bg-gray-500"
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <CompanyHeader />

      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-8">
          {/* Welcome Section */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Welcome, {user?.name ?? "Company"}!</h1>
              <p className="text-muted-foreground">Manage your job postings and review applications</p>
            </div>
            <Button size="lg" asChild>
              <Link href="/company/post-job">
                <Plus className="h-4 w-4 mr-2" />
                Post New Job
              </Link>
            </Button>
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

          {/* Active Jobs */}
          <Tabs defaultValue="jobs" className="space-y-6">
            <TabsList>
              <TabsTrigger value="jobs">Active Jobs</TabsTrigger>
              <TabsTrigger value="applications">Recent Applications</TabsTrigger>
              <TabsTrigger value="candidates">Shortlisted Candidates</TabsTrigger>
            </TabsList>

            <TabsContent value="jobs" className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Your Active Job Postings</h2>
                <Button variant="outline" asChild>
                  <Link href="/company/all-jobs">View All Jobs</Link>
                </Button>
              </div>

              {loadingJobs ? (
                <p>Loading jobs...</p>
              ) : jobs.length === 0 ? (
                <p>No active jobs yet. Post your first job!</p>
              ) : (
                jobs.map((job) => (
                  <Card key={job.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-lg">{job.title}</h3>
                            <Badge variant="secondary">{job.status || "Active"}</Badge>
                          </div>
                          <div className="flex items-center gap-6 text-sm text-muted-foreground mb-4">
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              <span>Posted {formatDate(job.postedAt || job.posted)}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Users className="h-4 w-4" />
                              <span>{job.applications || 0} applications</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Eye className="h-4 w-4" />
                              <span>{job.applications || 0} views</span> {/* view = application for now */}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/company/jobs/${job.id}/applications`}>View Applications</Link>
                            </Button>
                            <Button variant="outline" size="sm">
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </Button>
                            <Button variant="outline" size="sm">
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            {/*recent application*/}
            <TabsContent value="applications" className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Recent Applications</h2>
                <Button variant="outline">Filter Applications</Button>
              </div>

              {loadingApplications ? (
                <p>Loading applications...</p>
              ) : recentApplications.length === 0 ? (
                <p>No applications yet.</p>
              ) : (
                recentApplications.map((application) => (
                  <Card key={application.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                            <span className="text-sm font-bold text-primary-foreground">{application.avatar}</span>
                          </div>
                          <div>
                            <h3 className="font-semibold">{application.candidateName}</h3>
                            <p className="text-sm text-muted-foreground">{application.jobTitle}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Applied {formatDate(application.appliedDate)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            <div className={`h-2 w-2 rounded-full ${getStatusColor(application.status)}`} />
                            <span className="text-sm font-medium">{application.status}</span>
                          </div>
                          <Button variant="outline" size="sm">
                            View Profile
                          </Button>
                          <Button size="sm">Review</Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            <TabsContent value="candidates" className="space-y-4">
              <div className="mb-4">
                <h2 className="text-xl font-semibold mb-2">Shortlisted Candidates</h2>
                <p className="text-muted-foreground">Candidates you've marked for further consideration</p>
              </div>

              {loadingApplications ? (
                <p>Loading applications...</p>
              ) : recentApplications.filter(app => app.status === "Shortlisted").length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-semibold text-lg mb-2">No shortlisted candidates yet</h3>
                    <p className="text-muted-foreground mb-4">Start reviewing applications to build your shortlist</p>
                    <Button asChild>
                      <Link href="/company/dashboard?tab=applications">Review Applications</Link>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                recentApplications
                  .filter(app => app.status === "Shortlisted")
                  .map(application => (
                    <Card key={application.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                              <span className="text-sm font-bold text-primary-foreground">{application.avatar}</span>
                            </div>
                            <div>
                              <h3 className="font-semibold">{application.candidateName}</h3>
                              <p className="text-sm text-muted-foreground">{application.jobTitle}</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                Applied {formatDate(application.appliedDate)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                              <div className={`h-2 w-2 rounded-full ${getStatusColor(application.status)}`} />
                              <span className="text-sm font-medium">{application.status}</span>
                            </div>
                            <Button variant="outline" size="sm">
                              View Profile
                            </Button>
                            <Button size="sm">Review</Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
              )}
            </TabsContent>

          </Tabs>

          {/* Quick Stats */}
          <div className="grid md:grid-cols-2 gap-6 mt-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  Application Trends
                </CardTitle>
                <CardDescription>Applications received this week</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Monday</span>
                    <span className="font-semibold">12</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Tuesday</span>
                    <span className="font-semibold">18</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Wednesday</span>
                    <span className="font-semibold">15</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Thursday</span>
                    <span className="font-semibold">22</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-primary font-medium">Today</span>
                    <span className="font-semibold text-primary">8</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Performing Jobs</CardTitle>
                <CardDescription>Jobs with most applications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Software Engineering Intern</span>
                    <Badge variant="secondary">24</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">UX/UI Design Intern</span>
                    <Badge variant="secondary">18</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Data Science Intern</span>
                    <Badge variant="secondary">15</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
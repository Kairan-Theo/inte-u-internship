"use client"
import { Header } from "@/components/header"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import Link from "next/link"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Building2, MapPin, Clock, Eye, MessageSquare, Download, ExternalLink, Calendar } from "lucide-react"
import { Separator } from "@/components/ui/separator"

export default function StudentApplicationsPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "student")) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  if (isLoading || !user) {
    return null
  }

  const applications = [
    {
      id: "1",
      jobId: "1",
      title: "Software Engineering Intern",
      company: "TechCorp Thailand",
      location: "Bangkok",
      appliedDate: "2025-01-20",
      status: "In Review",
      statusColor: "bg-yellow-500",
      lastUpdate: "2025-01-22",
      timeline: [
        { date: "2025-01-20", event: "Application Submitted", completed: true },
        { date: "2025-01-22", event: "Under Review", completed: true },
        { date: "", event: "Interview", completed: false },
        { date: "", event: "Decision", completed: false },
      ],
    },
    {
      id: "2",
      jobId: "2",
      title: "UX/UI Design Intern",
      company: "Creative Studio",
      location: "Chiang Mai",
      appliedDate: "2025-01-18",
      status: "Interview Scheduled",
      statusColor: "bg-purple-500",
      lastUpdate: "2025-01-21",
      interviewDate: "2025-01-25",
      interviewTime: "14:00",
      timeline: [
        { date: "2025-01-18", event: "Application Submitted", completed: true },
        { date: "2025-01-19", event: "Under Review", completed: true },
        { date: "2025-01-25", event: "Interview Scheduled", completed: true },
        { date: "", event: "Decision", completed: false },
      ],
    },
    {
      id: "3",
      jobId: "4",
      title: "Data Science Intern",
      company: "Analytics Co.",
      location: "Bangkok",
      appliedDate: "2025-01-15",
      status: "Accepted",
      statusColor: "bg-green-500",
      lastUpdate: "2025-01-19",
      timeline: [
        { date: "2025-01-15", event: "Application Submitted", completed: true },
        { date: "2025-01-16", event: "Under Review", completed: true },
        { date: "2025-01-17", event: "Interview", completed: true },
        { date: "2025-01-19", event: "Accepted", completed: true },
      ],
    },
    {
      id: "4",
      jobId: "5",
      title: "Mobile Development Intern",
      company: "App Innovations",
      location: "Bangkok",
      appliedDate: "2025-01-10",
      status: "Rejected",
      statusColor: "bg-red-500",
      lastUpdate: "2025-01-14",
      timeline: [
        { date: "2025-01-10", event: "Application Submitted", completed: true },
        { date: "2025-01-12", event: "Under Review", completed: true },
        { date: "2025-01-14", event: "Not Selected", completed: true },
      ],
    },
  ]

  const activeApplications = applications.filter(
    (app) => app.status === "In Review" || app.status === "Interview Scheduled",
  )

  const completedApplications = applications.filter((app) => app.status === "Accepted" || app.status === "Rejected")

  const formatDate = (dateString: string) => {
    if (!dateString) return ""
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">My Applications</h1>
            <p className="text-muted-foreground">Track the status of your internship applications</p>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold mb-1">{applications.length}</div>
                <p className="text-sm text-muted-foreground">Total Applications</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold mb-1 text-yellow-600">
                  {applications.filter((a) => a.status === "In Review").length}
                </div>
                <p className="text-sm text-muted-foreground">In Review</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold mb-1 text-purple-600">
                  {applications.filter((a) => a.status === "Interview Scheduled").length}
                </div>
                <p className="text-sm text-muted-foreground">Interviews</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold mb-1 text-green-600">
                  {applications.filter((a) => a.status === "Accepted").length}
                </div>
                <p className="text-sm text-muted-foreground">Accepted</p>
              </CardContent>
            </Card>
          </div>

          {/* Applications Tabs */}
          <Tabs defaultValue="active" className="space-y-6">
            <TabsList>
              <TabsTrigger value="active">Active Applications ({activeApplications.length})</TabsTrigger>
              <TabsTrigger value="completed">Completed ({completedApplications.length})</TabsTrigger>
              <TabsTrigger value="all">All Applications ({applications.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="active" className="space-y-4">
              {activeApplications.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground mb-4">No active applications</p>
                    <Button asChild>
                      <Link href="/jobs">Browse Jobs</Link>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                activeApplications.map((app) => (
                  <Card key={app.id}>
                    <CardContent className="pt-6">
                      <div className="flex flex-col lg:flex-row gap-6">
                        {/* Left Section */}
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex gap-4">
                              <div className="h-14 w-14 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                                <Building2 className="h-7 w-7 text-muted-foreground" />
                              </div>
                              <div>
                                <h3 className="font-semibold text-lg mb-1">{app.title}</h3>
                                <p className="text-muted-foreground mb-2">{app.company}</p>
                                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                  <div className="flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    <span>{app.location}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    <span>Applied {formatDate(app.appliedDate)}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className={`h-2 w-2 rounded-full ${app.statusColor}`} />
                              <span className="text-sm font-medium">{app.status}</span>
                            </div>
                          </div>

                          {app.status === "Interview Scheduled" && app.interviewDate && (
                            <Card className="bg-primary/5 border-primary/20 mb-4">
                              <CardContent className="pt-4">
                                <div className="flex items-center gap-3">
                                  <Calendar className="h-5 w-5 text-primary" />
                                  <div>
                                    <p className="text-sm font-medium">Interview Scheduled</p>
                                    <p className="text-sm text-muted-foreground">
                                      {formatDate(app.interviewDate)} at {app.interviewTime}
                                    </p>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          )}

                          {/* Timeline */}
                          <div className="space-y-3">
                            <p className="text-sm font-medium">Application Progress</p>
                            <div className="space-y-2">
                              {app.timeline.map((step, index) => (
                                <div key={index} className="flex items-center gap-3">
                                  <div
                                    className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                                      step.completed
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-muted text-muted-foreground"
                                    }`}
                                  >
                                    {step.completed ? "✓" : index + 1}
                                  </div>
                                  <div className="flex-1">
                                    <p
                                      className={`text-sm font-medium ${step.completed ? "text-foreground" : "text-muted-foreground"}`}
                                    >
                                      {step.event}
                                    </p>
                                    {step.date && (
                                      <p className="text-xs text-muted-foreground">{formatDate(step.date)}</p>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Right Section - Actions */}
                        <div className="lg:w-48 flex flex-col gap-2">
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/jobs/${app.jobId}`}>
                              <Eye className="h-4 w-4 mr-2" />
                              View Job
                            </Link>
                          </Button>
                          <Button variant="outline" size="sm">
                            <MessageSquare className="h-4 w-4 mr-2" />
                            Message Company
                          </Button>
                          <Button variant="outline" size="sm">
                            <Download className="h-4 w-4 mr-2" />
                            Download Application
                          </Button>
                          <Separator className="my-2" />
                          <p className="text-xs text-muted-foreground">Last updated: {formatDate(app.lastUpdate)}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            <TabsContent value="completed" className="space-y-4">
              {completedApplications.map((app) => (
                <Card key={app.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex gap-4 flex-1">
                        <div className="h-14 w-14 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                          <Building2 className="h-7 w-7 text-muted-foreground" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg mb-1">{app.title}</h3>
                          <p className="text-muted-foreground mb-2">{app.company}</p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              <span>{app.location}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>Applied {formatDate(app.appliedDate)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <div className={`h-2 w-2 rounded-full ${app.statusColor}`} />
                          <span className="text-sm font-medium">{app.status}</span>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/jobs/${app.jobId}`}>
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="all" className="space-y-4">
              {applications.map((app) => (
                <Card key={app.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex gap-4 flex-1">
                        <div className="h-14 w-14 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                          <Building2 className="h-7 w-7 text-muted-foreground" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg mb-1">{app.title}</h3>
                          <p className="text-muted-foreground mb-2">{app.company}</p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              <span>{app.location}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>Applied {formatDate(app.appliedDate)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <div className={`h-2 w-2 rounded-full ${app.statusColor}`} />
                          <span className="text-sm font-medium">{app.status}</span>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/jobs/${app.jobId}`}>
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}

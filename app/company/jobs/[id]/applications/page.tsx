"use client"

import { use, useState, useEffect } from "react"
import { CompanyHeader } from "@/components/company_header"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Search,
  Filter,
  Download,
  MapPin,
  GraduationCap,
  Briefcase,
  ChevronLeft,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react"
import { db } from "@/lib/firebase"
import { doc, getDoc, collection, getDocs, updateDoc } from "firebase/firestore"

export default function JobApplicationsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  const [applications, setApplications] = useState<any[]>([])
  const [loadingApplications, setLoadingApplications] = useState(true)

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "company")) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  // Fetch applications from Firebase
  useEffect(() => {
    if (!user) return

    const fetchApplications = async () => {
      setLoadingApplications(true)
      try {
        const jobRef = doc(db, "jobs", id)
        const jobSnap = await getDoc(jobRef)
        if (!jobSnap.exists()) {
          console.error("Job not found")
          setApplications([])
          return
        }

        const applicantsSnapshot = await getDocs(collection(db, "jobs", id, "applicants"))
        const apps: any[] = []

        applicantsSnapshot.forEach((doc) => {
          const data = doc.data()
          apps.push({
            id: doc.id,
            candidateName: data.name,
            email: data.email,
            phone: data.phone,
            location: data.location,
            university: data.university,
            major: data.major,
            year: data.year,
            gpa: data.gpa,
            skills: data.skills || [],
            experience: data.experience,
            appliedDate: data.appliedAt?.toDate() || new Date(),
            status: data.status || "Under Review",
            avatar: data.avatar || data.name?.slice(0, 2).toUpperCase() || "NA",
            resumeUrl: data.resumeUrl || "#",
          })
        })

        // Sort by latest applied
        apps.sort((a, b) => b.appliedDate - a.appliedDate)
        setApplications(apps)
      } catch (err) {
        console.error("Failed to fetch applications", err)
        setApplications([])
      } finally {
        setLoadingApplications(false)
      }
    }

    fetchApplications()
  }, [id, user])

  const filteredApplications = applications.filter((app) => {
    const matchesSearch =
      app.candidateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.university.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.skills.some((skill: string) => skill.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesStatus = statusFilter === "all" || app.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const handleShortlist = async (applicationId: string) => {
    const application = applications.find(app => app.id === applicationId)
    if (!application) return

    // Toggle status
    const newStatus = application.status === "Shortlisted" ? "Under Review" : "Shortlisted"

    try {
      // Update in Firebase
      await updateDoc(doc(db, "jobs", id, "applicants", applicationId), {
        status: newStatus,
      })

      // Update locally
      setApplications(prev =>
        prev.map(app =>
          app.id === applicationId ? { ...app, status: newStatus } : app
        )
      )
    } catch (err) {
      console.error("Failed to update shortlist status", err)
    }
  }

  const handleStatusChange = async (applicationId: string, newStatus: string) => {
  try {
    await updateDoc(doc(db, "jobs", id, "applicants", applicationId), {
      status: newStatus,
    })

    setApplications((prev) =>
      prev.map((app) =>
        app.id === applicationId ? { ...app, status: newStatus } : app
      )
    )
  } catch (err) {
    console.error("Failed to update status", err)
  }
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Under Review":
        return Clock
      case "Shortlisted":
        return Eye
      case "Interview Scheduled":
        return CheckCircle
      case "Accepted":
        return CheckCircle
      case "Rejected":
        return XCircle
      default:
        return Clock
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
  }

  const stats = {
    total: applications.length,
    underReview: applications.filter((a) => a.status === "Under Review").length,
    shortlisted: applications.filter((a) => a.status === "Shortlisted").length,
    interviewed: applications.filter((a) => a.status === "Interview Scheduled").length,
  }

  const [jobTitle, setJobTitle] = useState("")

  useEffect(() => {
    if (!user) return

    const fetchJobTitle = async () => {
      try {
        const jobRef = doc(db, "jobs", id)
        const jobSnap = await getDoc(jobRef)
        if (jobSnap.exists()) {
          const data = jobSnap.data() as any
          // try common field names or fallback
          setJobTitle(data.title ?? data.jobTitle ?? data.position ?? "Untitled Position")
        } else {
          setJobTitle("Untitled Position")
        }
      } catch (err) {
        console.error("Failed to fetch job title", err)
        setJobTitle("Untitled Position")
      }
    }

    fetchJobTitle()
  }, [id, user])

  if (isLoading || !user) return null

  return (
    <div className="min-h-screen flex flex-col">
      <CompanyHeader />

      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-6">
            <Button variant="ghost" asChild className="mb-4">
              <Link href="/company/dashboard">
                <ChevronLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Link>
            </Button>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold mb-2">{jobTitle}</h1>
                <p className="text-muted-foreground">Review and manage applications for this position</p>
              </div>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export Applications
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold mb-1">{stats.total}</div>
                <p className="text-sm text-muted-foreground">Total Applications</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold mb-1 text-yellow-600">{stats.underReview}</div>
                <p className="text-sm text-muted-foreground">Under Review</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold mb-1 text-blue-600">{stats.shortlisted}</div>
                <p className="text-sm text-muted-foreground">Shortlisted</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold mb-1 text-purple-600">{stats.interviewed}</div>
                <p className="text-sm text-muted-foreground">Interviewed</p>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name, university, or skills..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="md:w-[200px]">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="Under Review">Under Review</SelectItem>
                    <SelectItem value="Shortlisted">Shortlisted</SelectItem>
                    <SelectItem value="Interview Scheduled">Interview Scheduled</SelectItem>
                    <SelectItem value="Accepted">Accepted</SelectItem>
                    <SelectItem value="Rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Applications List */}
          <div className="space-y-4">
            {loadingApplications ? (
              <p>Loading applications...</p>
            ) : filteredApplications.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">No applications found matching your filters</p>
                </CardContent>
              </Card>
            ) : (
              filteredApplications.map((application) => {
                const StatusIcon = getStatusIcon(application.status)
                return (
                  <Card key={application.id} className="hover:border-primary/50 transition-colors">
                    <CardContent className="pt-6">
                      <div className="flex flex-col lg:flex-row gap-6">
                        {/* Left Section - Profile */}
                        <div className="flex gap-4 lg:w-1/3">
                          <Avatar className="h-16 w-16 flex-shrink-0">
                            <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${application.email}`} />
                            <AvatarFallback className="text-lg">{application.avatar}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-lg mb-1">{application.candidateName}</h3>
                            <div className="space-y-1 text-sm text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <GraduationCap className="h-3 w-3" />
                                <span className="truncate">{application.university}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Briefcase className="h-3 w-3" />
                                <span className="truncate">
                                  {application.major} • Year {application.year}
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                <span>{application.location}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Middle Section - Details */}
                        <div className="flex-1 lg:border-l lg:pl-6">
                          <div className="mb-4">
                            <p className="text-sm font-medium mb-2">Skills</p>
                            <div className="flex flex-wrap gap-2">
                              {application.skills.map((skill: string) => (
                                <Badge key={skill} variant="secondary" className="text-xs">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <div className="mb-4">
                            <p className="text-sm font-medium mb-1">Experience</p>
                            <p className="text-sm text-muted-foreground">{application.experience}</p>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>GPA: {application.gpa}</span>
                            <span>•</span>
                            <span>Applied {formatDate(application.appliedDate)}</span>
                          </div>
                        </div>

                        {/* Right Section - Actions */}
                        <div className="lg:w-48 flex flex-col gap-3">
                          <div className="flex items-center gap-2 mb-2">
                            <div className={`h-2 w-2 rounded-full ${getStatusColor(application.status)}`} />
                            <span className="text-sm font-medium">{application.status}</span>
                          </div>
                          <Button variant="default" size="sm" className="w-full">
                            View Full Profile
                          </Button>
                          <Button
                            variant={application.status === "Shortlisted" ? "destructive" : "default"}
                            size="sm"
                            className="w-full"
                            onClick={() => handleShortlist(application.id)}
                          >
                            {application.status === "Shortlisted" ? "Remove from Shortlist" : "Shortlist"}
                          </Button>
                          <Select onValueChange={(value) => handleStatusChange(application.id, value)}>
                          <SelectTrigger size="sm">
                            <SelectValue placeholder="Update Status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Accepted">Accept</SelectItem>
                            <SelectItem value="Rejected">Reject</SelectItem>
                          </SelectContent>
                        </Select>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

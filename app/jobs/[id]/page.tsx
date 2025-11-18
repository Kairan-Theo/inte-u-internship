"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter, useParams } from "next/navigation"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  MapPin,
  Briefcase,
  Building2,
  Clock,
  Users,
  Share2,
  Bookmark,
  Check,
  ChevronLeft,
} from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { db } from "@/lib/firebase"
import { doc, getDoc, setDoc, updateDoc, deleteDoc, onSnapshot } from "firebase/firestore"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

type Job = {
  id: string
  title: string
  company: string
  category?: string
  type?: string
  location?: string
  tags?: string[]
  visa_support?: boolean
  postedAt?: Date
  description?: string
  responsibilities?: string[]
  requirements?: string[]
  salary?: string
  applicants?: number
  avatar?: string | null
  ratingAvg?: number
  ratingCount?: number
}

export default function JobDetailPage() {
  const params = useParams()
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id
  const router = useRouter()
  const { user } = useAuth()

  const [job, setJob] = useState<Job | null>(null)
  const [loading, setLoading] = useState(true)
  const [isSaved, setIsSaved] = useState(false)
  const [hasApplied, setHasApplied] = useState(false)
  const [myApplicationStatus, setMyApplicationStatus] = useState<string | null>(null)
  const [myRating, setMyRating] = useState<number>(0)
  const [ratingSubmitting, setRatingSubmitting] = useState(false)

  // Fetch job details (real-time)
  useEffect(() => {
    if (!id) return
    setLoading(true)
    const docRef = doc(db, "jobs", id)
    const unsub = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as any
        setJob({
          id: docSnap.id,
          title: data.title || "Untitled",
          company: data.company || "Unknown",
          category: data.category || "Other",
          type: data.type || "Full-time",
          location: data.location || "Unknown",
          tags: data.tags || [],
          visa_support: data.visa_support ?? false,
          postedAt: data.postedAt?.toDate ? data.postedAt.toDate() : new Date(),
          description: data.description || "",
          responsibilities: data.responsibilities || [],
          requirements: data.requirements || [],
          salary: data.salary || "N/A",
          applicants: data.applicants || 0,
          ratingAvg: Number(data.ratingAvg || 0),
          ratingCount: Number(data.ratingCount || 0),
        })
      } else {
        setJob(null)
      }
      setLoading(false)
    }, (err) => {
      console.error("Failed to subscribe to job", err)
      setJob(null)
      setLoading(false)
    })
    return () => unsub()
  }, [id])

  // Check if job is saved
  useEffect(() => {
    if (!user?.id || !job?.id) return

    const checkSaved = async () => {
      const savedSnap = await getDoc(doc(db, "users", user.id, "savedJobs", job.id))
      setIsSaved(savedSnap.exists())
    }

    checkSaved()
  }, [user?.id, job?.id])  


useEffect(() => {
  const run = async () => {
    if (!user?.id || !job?.id) return
    try {
      // Check application status
      const applicantRef = doc(db, "jobs", job.id, "applicants", user.id)
      const applicantSnap = await getDoc(applicantRef)
      const exists = applicantSnap.exists()
      setHasApplied(exists)
      
      if (exists) {
        const data = applicantSnap.data() as any
        setMyApplicationStatus(data?.status ?? null)
      } else {
        setMyApplicationStatus(null)
      }
      
      // Check if user has already reviewed (from public reviews collection)
      const reviewRef = doc(db, "jobs", job.id, "reviews", user.id)
      const reviewSnap = await getDoc(reviewRef)
      if (reviewSnap.exists()) {
        setMyRating(Number(reviewSnap.data()?.rating || 0))
      } else {
        setMyRating(0)
      }
      
    } catch (err) {
      console.error("Failed to fetch application status", err)
    }
  }
  run()
}, [user?.id, job?.id])
  
  const canReview = user?.role === "student" && hasApplied && myApplicationStatus === "Accepted"
  
  const handleSetRating = async (value: number) => {
    if (!canReview || !user?.id || !job?.id) return
    
    try {
      setRatingSubmitting(true)
      
      // 1. Check if user already has a review (get old rating from PUBLIC reviews)
      const reviewRef = doc(db, "jobs", job.id, "reviews", user.id)
      const reviewSnap = await getDoc(reviewRef)
      const oldRating = reviewSnap.exists() ? Number(reviewSnap.data()?.rating || 0) : 0
      
      console.log("Old rating:", oldRating, "New rating:", value)
      
      // 2. Save/update public review (MUST be public for company profile!)
      await setDoc(reviewRef, {
        userId: user.id,
        userName: user.name || "Anonymous",
        userAvatar: user.avatar || null,
        rating: value,
        comment: "", // For future written reviews
        jobId: job.id,
        jobTitle: job.title,
        company: job.company,
        createdAt: reviewSnap.exists() ? reviewSnap.data()?.createdAt : new Date(),
        updatedAt: new Date()
      }, { merge: true })
      
      console.log("✅ Review saved to public collection")
      
      // 3. Also update in applicant doc (for permission tracking)
      await updateDoc(doc(db, "jobs", job.id, "applicants", user.id), { 
        rating: value,
        hasReviewed: true 
      })
      
      console.log("✅ Applicant doc updated")
      
      // 4. Update job's aggregate rating
      const jobDocRef = doc(db, "jobs", job.id)
      const jobDocSnap = await getDoc(jobDocRef)
      
      if (!jobDocSnap.exists()) {
        console.error("❌ Job document not found!")
        throw new Error("Job not found")
      }
      
      const jobData: any = jobDocSnap.data()
      const sum = Number(jobData.ratingSum || 0)
      const count = Number(jobData.ratingCount || 0)
      
      console.log("Current sum:", sum, "Current count:", count)
      
      // Calculate new values
      let newSum: number
      let newCount: number
      
      if (oldRating > 0) {
        // This is an UPDATE - subtract old rating, add new rating
        newSum = sum - oldRating + value
        newCount = count // Count stays the same
        console.log("UPDATE: Subtracting", oldRating, "and adding", value)
      } else {
        // This is a NEW rating - just add it
        newSum = sum + value
        newCount = count + 1
        console.log("NEW: Adding", value, "to sum, incrementing count")
      }
      
      const avg = newCount > 0 ? newSum / newCount : 0
      
      console.log("New sum:", newSum, "New count:", newCount, "New avg:", avg)
      
      // Save to Firestore

      await updateDoc(jobDocRef, {
        ratingSum: newSum,
        ratingCount: newCount,
        ratingAvg: avg,
      })

      console.log("✅ Job aggregate rating updated!")
      
      // 5. Update local state
      setMyRating(value)
      setJob((prev) => (prev ? { ...prev, ratingAvg: avg, ratingCount: newCount } : prev))
      
      alert("Rating submitted successfully!")
      
    } catch (err) {
      console.error("❌ Failed to set rating:", err)
      alert("Failed to submit rating: " + (err as Error).message)
    } finally {
      setRatingSubmitting(false)
    }
  }

  // Apply logic
  const handleApply = async () => {
    if (!user?.id) {
      router.push("/login")
      return
    }

    if (user.role !== "student") {
      alert("Only students can apply for jobs")
      return
    }

    if (!job) {
      alert("Job not found")
      return
    }

    try {
      const applicantRef = doc(db, "jobs", job.id, "applicants", user.id)
      const applicantSnap = await getDoc(applicantRef)

      if (applicantSnap.exists()) {
        alert("You have already applied for this job")
        return
      }

      // Save applicant
      await setDoc(applicantRef, {
        appliedAt: new Date(),
        userId: user.id,
        name: user.name || "",
        email: user.email || "",
      })

      // Increment job applicants count
      await updateDoc(doc(db, "jobs", job.id), {
        applicants: (job.applicants || 0) + 1,
      })

      // Update local state
      setJob({ ...job, applicants: (job.applicants || 0) + 1 })
      alert("Successfully applied!")
    } catch (err) {
      console.error("Failed to apply", err)
      alert("Failed to apply, please try again")
    }
  }

  // Toggle save/unsave job
  const handleSave = async () => {
    if (!user?.id || !job?.id) {
      router.push("/login")
      return
    }

    try {
      const savedJobRef = doc(db, "users", user.id, "savedJobs", job.id)

      if (isSaved) {
        await deleteDoc(savedJobRef)
        setIsSaved(false)
        alert("Job removed from saved jobs")
      } else {
        await setDoc(savedJobRef, {
          savedAt: new Date(),
          jobId: job.id,
          title: job.title,
          company: job.company,
        })
        setIsSaved(true)
        alert("Job saved successfully!")
      }
    } catch (err) {
      console.error("Failed to toggle save job", err)
      alert("Failed to save job, please try again")
    }
  }

  const formatDate = (date: Date) => {
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays === 0) return "Today"
    if (diffDays === 1) return "Yesterday"
    if (diffDays < 7) return `${diffDays} days ago`
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
    return `${Math.floor(diffDays / 30)} months ago`
  }

  if (loading) return <div className="min-h-screen flex flex-col"><Header /><div className="flex-1 flex items-center justify-center"><p>Loading job details...</p></div></div>
  if (!job) return <div className="min-h-screen flex flex-col"><Header /><div className="flex-1 flex items-center justify-center"><div className="text-center"><h1 className="text-2xl font-bold mb-2">Job not found</h1><p className="text-muted-foreground mb-4">The job you're looking for doesn't exist</p><Button asChild><Link href="/jobs">Browse Jobs</Link></Button></div></div></div>

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Back Button */}
        <div className="border-b">
          <div className="container mx-auto px-4 py-4">
            <Button variant="ghost" asChild>
              <Link href="/jobs">
                <ChevronLeft className="h-4 w-4 mr-2" />
                Back to Jobs
              </Link>
            </Button>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Job Header */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex gap-4 mb-6">
                    <div className="h-16 w-16 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                        <Avatar className="h-14 w-14">
                          <AvatarImage src={job.avatar || "/placeholder-company.svg"} />
                          <AvatarFallback>
                            {job.company?.charAt(0)?.toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                    </div>
                    <div className="flex-1">
                      <h1 className="text-3xl font-bold mb-2">{job.title}</h1>

                      <p className="text-xl text-muted-foreground mb-4">
                      {job.company}
                      
                      {/* Always show rating - either actual rating or empty stars */}
                      <span className="ml-3 inline-flex items-center text-sm">
                        <span className="inline-flex items-center">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <span 
                              key={n} 
                              className={(job.ratingAvg || 0) >= n ? "text-yellow-500" : "text-gray-300"}
                            >
                              &#9733;
                            </span>
                          ))}
                        </span>
                        {/* Only show text if there are actual ratings */}
                        {job.ratingCount && job.ratingCount > 0 && (
                          <span className="ml-2 text-muted-foreground">
                            {job.ratingAvg?.toFixed(1)} ({job.ratingCount})
                          </span>
                        )}
                      </span>
                      
                      {/* Student's own rating section - only if they can review */}
                      {canReview && (
                        <span className="ml-3 inline-flex items-center gap-1">
                          <span className="text-xs text-muted-foreground mr-1">Your rating:</span>
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => handleSetRating(n)}
                              disabled={ratingSubmitting}
                              className="p-0 m-0 hover:scale-110 transition-transform"
                              aria-label={`Rate ${n} star${n > 1 ? "s" : ""}`}
                            >
                              <span className={myRating >= n ? "text-yellow-500" : "text-gray-300"}>
                                &#9733;
                              </span>
                            </button>
                          ))}
                        </span>
                      )}
                    </p>

                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          <span>{job.location}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Briefcase className="h-4 w-4" />
                          <span>{job.type}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          <span>Posted {formatDate(job.postedAt!)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          <span>{job.applicants} applicants</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-6">
                    {job.tags?.map((tag, idx) => (
                      <Badge key={idx} variant="secondary">{tag}</Badge>
                    ))}
                  </div>

                  <div className="flex gap-3">
                    <Button size="lg" className="flex-1" onClick={handleApply}>Apply Now</Button>
                    <Button size="lg" variant="outline" onClick={handleSave}>
                      <Bookmark className={`h-4 w-4 ${isSaved ? "text-yellow-500" : ""}`} />
                    </Button>
                    <Button size="lg" variant="outline">
                      <Share2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Description, Responsibilities, Requirements */}
              <Card><CardContent className="pt-6"><h2 className="text-xl font-semibold mb-4">About the Role</h2><p className="text-muted-foreground leading-relaxed">{job.description}</p></CardContent></Card>
              <Card><CardContent className="pt-6"><h2 className="text-xl font-semibold mb-4">Responsibilities</h2><ul className="space-y-3">{job.responsibilities?.map((item, idx) => <li key={idx} className="flex gap-3"><Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" /><span className="text-muted-foreground">{item}</span></li>)}</ul></CardContent></Card>
              <Card><CardContent className="pt-6"><h2 className="text-xl font-semibold mb-4">Requirements</h2><ul className="space-y-3">{job.requirements?.map((item, idx) => <li key={idx} className="flex gap-3"><Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" /><span className="text-muted-foreground">{item}</span></li>)}</ul></CardContent></Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-semibold mb-4">Job Information</h3>
                  <div className="space-y-4">
                    <div><p className="text-sm text-muted-foreground mb-1">Salary Range</p><p className="font-medium">{job.salary}</p></div>
                    <Separator />
                    <div><p className="text-sm text-muted-foreground mb-1">Job Type</p><p className="font-medium">{job.type}</p></div>
                    <Separator />
                    <div><p className="text-sm text-muted-foreground mb-1">Location</p><p className="font-medium">{job.location}</p></div>
                    <Separator />
                    <div><p className="text-sm text-muted-foreground mb-1">Category</p><Badge>{job.category}</Badge></div>
                    <Separator />
                    <div><p className="text-sm text-muted-foreground mb-1">Visa Support</p><Badge className={job.visa_support ? "bg-green-100 text-green-700 border-green-200" : "bg-red-100 text-red-700 border-red-200"}>{job.visa_support ? "Visa Supported" : "Visa Not Supported"}</Badge></div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}








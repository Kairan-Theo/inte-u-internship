"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, MapPin, Briefcase, Building2, Clock, Users } from "lucide-react"
import { CATEGORIES, JOB_TYPES, LOCATIONS } from "@/lib/mock-data"
import { getJobs } from "@/lib/firebase"
import { getUserProfile } from "@/lib/firebase"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"


export type Job = {
  id: string
  title: string
  company: string
  category?: string
  type?: string
  location?: string
  tags?: string[]
  visa_support?: boolean
  postedAt?: any
  avatar?: string | null
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [selectedType, setSelectedType] = useState("All")
  const [selectedLocation, setSelectedLocation] = useState("All")
  const [selectedVisa, setSelectedVisa] = useState("All")

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true)
      try {
        const allJobs = await getJobs()

        const jobsWithAvatars: Job[] = await Promise.all(
          allJobs.map(async (job: any) => {
            let companyAvatar = null

            if (job.companyId) {
              const companyProfile = await getUserProfile(job.companyId)
              companyAvatar = companyProfile?.avatar || null
            }

            // Normalize + add avatar
            return {
              id: job.id || "unknown",
              title: job.title || "Untitled",
              company: job.company || "Unknown",
              category: job.category || "Other",
              type: job.type || "Full-time",
              location: job.location || "Unknown",
              tags: job.tags || [],
              visa_support: job.visa_support ?? false,
              postedAt: job.postedAt ?? new Date(),
              avatar: companyAvatar,
            }
          })
        )

        setJobs(jobsWithAvatars) // <-- only one call, correct final data
      } catch (err) {
        console.error("Failed to fetch jobs", err)
      } finally {
        setLoading(false)
      }
    }

    fetchJobs()
  }, [])


  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.tags?.some((tag: string) => tag.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesCategory =
      selectedCategory === "All" ||
      job.category?.toLowerCase() === selectedCategory.toLowerCase()

    const matchesType =
      selectedType === "All" || job.type?.toLowerCase() === selectedType.toLowerCase()

    const matchesLocation =
      selectedLocation === "All" || job.location?.toLowerCase() === selectedLocation.toLowerCase()

    const matchesVisa =
      selectedVisa === "All" ||
      (selectedVisa === "Supported" ? job.visa_support : !job.visa_support)

    return matchesSearch && matchesCategory && matchesType && matchesLocation && matchesVisa
  })

  const formatDate = (date: any) => {
    const d = new Date(date)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - d.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays === 0) return "Today"
    if (diffDays === 1) return "Yesterday"
    if (diffDays < 7) return `${diffDays} days ago`
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
    return `${Math.floor(diffDays / 30)} months ago`
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        <section className="bg-gradient-to-br from-primary/5 via-background to-accent/5 border-b">
          <div className="container mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold mb-4">Browse Internships</h1>
            <p className="text-muted-foreground text-lg mb-8">
              Discover {jobs.length} exciting opportunities from top companies
            </p>

            <div className="max-w-4xl">
              <div className="flex flex-col md:flex-row gap-3 bg-card p-3 rounded-xl border shadow-sm">
                <div className="flex-1 flex items-center gap-3 px-4 py-2 bg-muted/50 rounded-lg">
                  <Search className="h-5 w-5 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Search by title, company, or skills..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="border-0 bg-transparent shadow-none focus-visible:ring-0 p-0"
                  />
                </div>
                <Button size="lg" className="md:w-auto">
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Filters Sidebar */}
            <aside className="lg:w-64 space-y-6">
              <div>
                <h3 className="font-semibold mb-3">Category</h3>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Job Type</h3>
                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {JOB_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Location</h3>
                <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LOCATIONS.map((l) => (
                      <SelectItem key={l} value={l}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Visa Support</h3>
                <Select value={selectedVisa} onValueChange={setSelectedVisa}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["All", "Supported", "Not Supported"].map((v) => (
                      <SelectItem key={v} value={v}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {(selectedCategory !== "All" || selectedType !== "All" || selectedLocation !== "All") && (
                <Button
                  variant="outline"
                  className="w-full bg-transparent"
                  onClick={() => {
                    setSelectedCategory("All")
                    setSelectedType("All")
                    setSelectedLocation("All")
                    setSelectedVisa("All")
                  }}
                >
                  Clear Filters
                </Button>
              )}
            </aside>

            {/* Job Listings */}
            <div className="flex-1">
              {loading ? (
                <p>Loading jobs...</p>
              ) : (
                <div className="space-y-4">
                  {filteredJobs.length === 0 ? (
                    <Card>
                      <CardContent className="py-12 text-center">
                        <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="font-semibold text-lg mb-2">No jobs found</h3>
                        <p className="text-muted-foreground mb-4">Try adjusting your filters or search query</p>
                        <Button
                          variant="outline"
                          onClick={() => {
                            setSearchQuery("")
                            setSelectedCategory("All")
                            setSelectedType("All")
                            setSelectedLocation("All")
                          }}
                        >
                          Clear All Filters
                        </Button>
                      </CardContent>
                    </Card>
                  ) : (
                    filteredJobs.map((job) => (
                      <Link key={job.id} href={`/jobs/${job.id}`} className="block">
                        <Card className="hover:border-primary/50 transition-colors cursor-pointer mb-4">
                          <CardContent className="p-6">
                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                              <div className="flex gap-4">
                                <div className="h-14 w-14 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                                  <Avatar className="h-14 w-14">
                                    <AvatarImage src={job.avatar || "/placeholder-company.svg"} />
                                    <AvatarFallback>
                                      {job.company?.charAt(0)?.toUpperCase()}
                                    </AvatarFallback>
                                  </Avatar>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h3 className="text-lg font-semibold mb-1 hover:text-primary transition-colors">{job.title}</h3>
                                  <p className="text-muted-foreground mb-3">{job.company}</p>
                                </div>
                              </div>
                              <div className="flex md:flex-col gap-2">
                                <Badge variant="secondary">{job.category}</Badge>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

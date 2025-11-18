"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { CompanyHeader } from "@/components/company_header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, X, Save, Eye } from "lucide-react"
import { postJob } from "@/lib/firebase" // import helper

export default function PostJobPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  // === Form state ===
  const [title, setTitle] = useState("")
  const [category, setCategory] = useState("")
  const [type, setType] = useState("")
  const [location, setLocation] = useState("")
  const [salary, setSalary] = useState("")
  const [description, setDescription] = useState("")
  const [visaSupport, setVisaSupport] = useState(false)
  const [requirements, setRequirements] = useState<string[]>([""])
  const [responsibilities, setResponsibilities] = useState<string[]>([""])
  const [skills, setSkills] = useState<string[]>([])
  const [currentSkill, setCurrentSkill] = useState("")
  const [loading, setLoading] = useState(false)

  // === Auth redirect ===
  useEffect(() => {
    if (!isLoading && (!user || user.role !== "company")) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  if (isLoading || !user) return null

  // === Handlers for dynamic fields ===
  const addSkill = () => {
    if (currentSkill.trim() && !skills.includes(currentSkill.trim())) {
      setSkills([...skills, currentSkill.trim()])
      setCurrentSkill("")
    }
  }

  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter((skill) => skill !== skillToRemove))
  }

  const addRequirement = () => setRequirements([...requirements, ""])
  const updateRequirement = (i: number, v: string) => {
    const arr = [...requirements]
    arr[i] = v
    setRequirements(arr)
  }
  const removeRequirement = (i: number) => setRequirements(requirements.filter((_, idx) => idx !== i))

  const addResponsibility = () => setResponsibilities([...responsibilities, ""])
  const updateResponsibility = (i: number, v: string) => {
    const arr = [...responsibilities]
    arr[i] = v
    setResponsibilities(arr)
  }
  const removeResponsibility = (i: number) => setResponsibilities(responsibilities.filter((_, idx) => idx !== i))

  // === Submit ===
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
      console.log("User before posting:", user) /////
      console.log("User name:", user.name)
    try {
      await postJob({
        title,
        category,
        type,
        location,
        salary,
        visaSupport,
        description,
        requirements,
        responsibilities,
        skills,
        companyId: user.id,
        companyName: user.name,
      },
      user ///////
    )
      alert("Job posted successfully!")
      router.push("/company/dashboard")
    } catch (err: any) {
      alert(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <CompanyHeader />
      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Post a New Job</h1>
              <p className="text-muted-foreground">Fill in the details to create a new job posting</p>
            </div>
            <Button variant="outline">
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
          </div>

          <form onSubmit={handleSubmit}>
            {/* === Basic Info === */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
                <CardDescription>Essential details about the internship position</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Job Title *</Label>
                  <Input
                    id="title"
                    placeholder="e.g. Software Engineering Intern"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <Select value={category} onValueChange={setCategory} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="engineering">Engineering</SelectItem>
                        <SelectItem value="design">Design</SelectItem>
                        <SelectItem value="marketing">Marketing</SelectItem>
                        <SelectItem value="data-science">Data Science</SelectItem>
                        <SelectItem value="business">Business</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="type">Job Type *</Label>
                    <Select value={type} onValueChange={setType} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full-time">Full-time</SelectItem>
                        <SelectItem value="part-time">Part-time</SelectItem>
                        <SelectItem value="remote">Remote</SelectItem>
                        <SelectItem value="hybrid">Hybrid</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="location">Location *</Label>
                    <Input
                      id="location"
                      placeholder="e.g. Bangkok, Thailand"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="salary">Salary Range (THB/month) *</Label>
                    <Input
                      id="salary"
                      placeholder="e.g. 15,000 - 20,000"
                      required
                      value={salary}
                      onChange={(e) => setSalary(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="visa_support">Visa Support</Label>
                  <Select
                    value={visaSupport ? "supported" : "not_supported"}
                    onValueChange={(v) => setVisaSupport(v === "supported")}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select visa support" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="supported">Supported</SelectItem>
                      <SelectItem value="not_supported">Not Supported</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Job Description *</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe the role..."
                    rows={6}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* === Requirements === */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Requirements</CardTitle>
                <CardDescription>List the qualifications or skills needed</CardDescription>
              </CardHeader>
              <CardContent>
                {requirements.map((req, i) => (
                  <div key={i} className="flex gap-2 mb-2">
                    <Input
                      value={req}
                      placeholder="e.g. Bachelor's degree in CS"
                      onChange={(e) => updateRequirement(i, e.target.value)}
                    />
                    <Button type="button" variant="ghost" onClick={() => removeRequirement(i)}>
                      <X />
                    </Button>
                  </div>
                ))}
                <Button type="button" variant="outline" onClick={addRequirement}>
                  <Plus /> Add Requirement
                </Button>
              </CardContent>
            </Card>

            {/* === Responsibilities === */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Responsibilities</CardTitle>
                <CardDescription>Tasks the intern will be responsible for</CardDescription>
              </CardHeader>
              <CardContent>
                {responsibilities.map((resp, i) => (
                  <div key={i} className="flex gap-2 mb-2">
                    <Input
                      value={resp}
                      placeholder="e.g. Assist in frontend development"
                      onChange={(e) => updateResponsibility(i, e.target.value)}
                    />
                    <Button type="button" variant="ghost" onClick={() => removeResponsibility(i)}>
                      <X />
                    </Button>
                  </div>
                ))}
                <Button type="button" variant="outline" onClick={addResponsibility}>
                  <Plus /> Add Responsibility
                </Button>
              </CardContent>
            </Card>

            {/* === Skills === */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Skills</CardTitle>
                <CardDescription>List required skills</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2 mb-2">
                  <Input
                    placeholder="e.g. React, Python"
                    value={currentSkill}
                    onChange={(e) => setCurrentSkill(e.target.value)}
                  />
                  <Button type="button" onClick={addSkill}>
                    <Plus />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="flex items-center gap-1">
                      {skill}
                      <X className="h-3 w-3 cursor-pointer" onClick={() => removeSkill(skill)} />
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>


            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
              <Button type="submit" disabled={loading}>
                <Save className="h-4 w-4 mr-2" />
                {loading ? "Posting..." : "Post Job"}
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}

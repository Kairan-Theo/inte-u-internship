"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import {
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  Award,
  Briefcase,
  GraduationCap,
  Globe,
  Github,
  Linkedin,
  Mail,
  Phone,
} from "lucide-react"
import { Separator } from "@/components/ui/separator"

export default function StudentPortfolio() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "student")) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  if (isLoading || !user) {
    return null
  }

  const portfolio = {
    bio: "Passionate computer science student with a love for building web applications and solving complex problems. Looking for opportunities to learn and grow in a dynamic environment.",
    skills: ["React", "TypeScript", "Node.js", "Python", "SQL", "Git", "Figma", "Tailwind CSS"],
    education: [
      {
        id: "1",
        institution: "Chulalongkorn University",
        degree: "Bachelor of Engineering in Computer Engineering",
        period: "2022 - 2026",
        gpa: "3.75",
      },
    ],
    experience: [
      {
        id: "1",
        title: "Web Development Intern",
        company: "Tech Startup",
        period: "Jun 2024 - Aug 2024",
        description:
          "Developed responsive web applications using React and Node.js. Collaborated with designers to implement user interfaces.",
      },
    ],
    projects: [
      {
        id: "1",
        title: "E-commerce Platform",
        description:
          "Built a full-stack e-commerce website with product management, shopping cart, and payment integration.",
        technologies: ["React", "Node.js", "MongoDB", "Stripe"],
        link: "https://github.com/username/ecommerce",
        image: "/ecommerce-concept.png",
      },
      {
        id: "2",
        title: "Task Management App",
        description: "Created a collaborative task management application with real-time updates and team features.",
        technologies: ["Next.js", "TypeScript", "Prisma", "PostgreSQL"],
        link: "https://github.com/username/taskapp",
        image: "/task-management-concept.png",
      },
    ],
    certifications: [
      {
        id: "1",
        name: "AWS Certified Cloud Practitioner",
        issuer: "Amazon Web Services",
        date: "2024",
      },
      {
        id: "2",
        name: "React Developer Certification",
        issuer: "Meta",
        date: "2023",
      },
    ],
    contact: {
      email: user.email,
      phone: "+66 XX XXX XXXX",
      website: "https://portfolio.example.com",
      github: "https://github.com/username",
      linkedin: "https://linkedin.com/in/username",
    },
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">My Portfolio</h1>
              <p className="text-muted-foreground">Showcase your skills, projects, and experience</p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline">
                <ExternalLink className="h-4 w-4 mr-2" />
                Preview Public Profile
              </Button>
              <Button onClick={() => setIsEditing(!isEditing)}>
                <Edit className="h-4 w-4 mr-2" />
                {isEditing ? "Save Changes" : "Edit Portfolio"}
              </Button>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Sidebar */}
            <div className="space-y-6">
              {/* Profile Card */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center text-center">
                    <div className="h-24 w-24 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center mb-4">
                      <span className="text-3xl font-bold text-primary-foreground">
                        {user.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold mb-1">{user.name}</h2>
                    <p className="text-sm text-muted-foreground mb-4">Computer Engineering Student</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      <Badge variant="secondary">Available for Internships</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Contact Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">{portfolio.contact.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">{portfolio.contact.phone}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center gap-3 text-sm">
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    <a href={portfolio.contact.website} className="text-primary hover:underline">
                      Portfolio Website
                    </a>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Github className="h-4 w-4 text-muted-foreground" />
                    <a href={portfolio.contact.github} className="text-primary hover:underline">
                      GitHub Profile
                    </a>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Linkedin className="h-4 w-4 text-muted-foreground" />
                    <a href={portfolio.contact.linkedin} className="text-primary hover:underline">
                      LinkedIn Profile
                    </a>
                  </div>
                </CardContent>
              </Card>

              {/* Skills */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Skills</CardTitle>
                    {isEditing && (
                      <Button size="sm" variant="ghost">
                        <Plus className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {portfolio.skills.map((skill) => (
                      <Badge key={skill} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* About */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>About Me</CardTitle>
                    {isEditing && (
                      <Button size="sm" variant="ghost">
                        <Edit className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <Textarea defaultValue={portfolio.bio} rows={4} placeholder="Tell employers about yourself..." />
                  ) : (
                    <p className="text-muted-foreground leading-relaxed">{portfolio.bio}</p>
                  )}
                </CardContent>
              </Card>

              {/* Projects */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Projects</CardTitle>
                      <CardDescription>Showcase your best work</CardDescription>
                    </div>
                    {isEditing && (
                      <Button size="sm">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Project
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {portfolio.projects.map((project) => (
                    <div key={project.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg mb-2">{project.title}</h3>
                          <p className="text-muted-foreground text-sm mb-3">{project.description}</p>
                          <div className="flex flex-wrap gap-2 mb-3">
                            {project.technologies.map((tech) => (
                              <Badge key={tech} variant="outline" className="text-xs">
                                {tech}
                              </Badge>
                            ))}
                          </div>
                          <a
                            href={project.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-primary hover:underline flex items-center gap-1"
                          >
                            View on GitHub
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                        {isEditing && (
                          <div className="flex gap-2">
                            <Button size="sm" variant="ghost">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="ghost">
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        )}
                      </div>
                      <img
                        src={project.image || "/placeholder.svg"}
                        alt={project.title}
                        className="w-full rounded-lg border"
                      />
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Experience */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Briefcase className="h-5 w-5" />
                        Work Experience
                      </CardTitle>
                    </div>
                    {isEditing && (
                      <Button size="sm">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Experience
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {portfolio.experience.map((exp) => (
                    <div key={exp.id} className="border-l-2 border-primary pl-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-semibold">{exp.title}</h3>
                          <p className="text-sm text-muted-foreground">{exp.company}</p>
                          <p className="text-xs text-muted-foreground mt-1">{exp.period}</p>
                        </div>
                        {isEditing && (
                          <div className="flex gap-2">
                            <Button size="sm" variant="ghost">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="ghost">
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{exp.description}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Education */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <GraduationCap className="h-5 w-5" />
                        Education
                      </CardTitle>
                    </div>
                    {isEditing && (
                      <Button size="sm">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Education
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {portfolio.education.map((edu) => (
                    <div key={edu.id} className="border-l-2 border-secondary pl-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-semibold">{edu.degree}</h3>
                          <p className="text-sm text-muted-foreground">{edu.institution}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {edu.period} • GPA: {edu.gpa}
                          </p>
                        </div>
                        {isEditing && (
                          <div className="flex gap-2">
                            <Button size="sm" variant="ghost">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="ghost">
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Certifications */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Award className="h-5 w-5" />
                        Certifications
                      </CardTitle>
                    </div>
                    {isEditing && (
                      <Button size="sm">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Certification
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {portfolio.certifications.map((cert) => (
                    <div key={cert.id} className="flex items-start justify-between p-3 border rounded-lg">
                      <div className="flex gap-3">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Award className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-sm">{cert.name}</h3>
                          <p className="text-xs text-muted-foreground">{cert.issuer}</p>
                          <p className="text-xs text-muted-foreground">{cert.date}</p>
                        </div>
                      </div>
                      {isEditing && (
                        <div className="flex gap-2">
                          <Button size="sm" variant="ghost">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost">
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

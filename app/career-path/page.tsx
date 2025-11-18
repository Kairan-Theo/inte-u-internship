"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { recommendCareerPaths, type ProfileInput, type Recommendation } from "@/lib/recommender"

export default function CareerPathPage() {
  const [interests, setInterests] = useState("")
  const [skills, setSkills] = useState("")
  const [experience, setExperience] = useState<ProfileInput["experience"]>("beginner")
  const [preferredField, setPreferredField] = useState("")
  const [results, setResults] = useState<Recommendation[] | null>(null)

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const recs = recommendCareerPaths({ interests, skills, experience, preferredField })
    setResults(recs)
  }

  return (
    <div>
      <Header />
      <section className="py-10">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">AI Career Path Recommendations</h1>
          <p className="text-muted-foreground mb-6">
            Get personalized career path suggestions based on your interests, skills, and experience.
          </p>

          <Card>
            <CardHeader>
              <CardTitle>Tell us about you</CardTitle>
              <CardDescription>We’ll use this to tailor your recommendations.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Interests</label>
                  <input
                    type="text"
                    placeholder="e.g., AI, NLP, computer vision, backend APIs"
                    value={interests}
                    onChange={(e) => setInterests(e.target.value)}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Current skills</label>
                  <textarea
                    placeholder="e.g., Python, TensorFlow, SQL, React, Docker"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                    rows={3}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Experience level</label>
                  <select
                    value={experience}
                    onChange={(e) => setExperience(e.target.value as ProfileInput["experience"])}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Preferred field (optional)</label>
                  <input
                    type="text"
                    placeholder="e.g., Frontend, Backend, Data, Security"
                    value={preferredField}
                    onChange={(e) => setPreferredField(e.target.value)}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  />
                </div>
                <Button type="submit">Get Recommendations</Button>
              </form>
            </CardContent>
          </Card>

          {results && (
            <div className="mt-8 space-y-6">
              <h2 className="text-2xl font-semibold">Recommended Paths</h2>
              {results.length === 0 ? (
                <p className="text-muted-foreground">No strong matches found. Try adding more details or different interests.</p>
              ) : (
                results.map((rec, idx) => (
                  <Card key={idx}>
                    <CardHeader>
                      <CardTitle>{rec.track}</CardTitle>
                      <CardDescription>{rec.summary}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <div className="font-medium">Why it fits</div>
                        <ul className="list-disc list-inside text-sm text-muted-foreground">
                          {rec.whyItFits.map((w, i) => (
                            <li key={i}>{w}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <div className="font-medium">Key skills</div>
                        <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                          {rec.keySkills.map((k, i) => (
                            <span key={i} className="rounded-md border px-2 py-1">{k}</span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <div className="font-medium">Next steps</div>
                        <ol className="list-decimal list-inside text-sm text-muted-foreground">
                          {rec.nextSteps.map((n, i) => (
                            <li key={i}>{n}</li>
                          ))}
                        </ol>
                      </div>
                      <div>
                        <div className="font-medium">Resources</div>
                        <ul className="list-disc list-inside text-sm text-muted-foreground">
                          {rec.resources.map((r, i) => (
                            <li key={i}>
                              <Link href={r.url} className="text-primary hover:underline" target="_blank" rel="noreferrer">
                                {r.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                      {rec.sampleRoles.length > 0 && (
                        <div>
                          <div className="font-medium">Sample roles</div>
                          <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                            {rec.sampleRoles.map((role, i) => (
                              <span key={i} className="rounded-md border px-2 py-1">{role}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
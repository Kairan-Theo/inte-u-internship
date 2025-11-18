"use client"

import { useMemo, useState } from "react"
import { Header } from "@/components/header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
// Removed composer inputs to convert page into a pure feed
import { Badge } from "@/components/ui/badge"
import { MOCK_SKILL_SWAPS, type SkillSwap } from "@/lib/skill-swaps"
import { Share2, ThumbsUp, MessageSquare } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"

export default function CommunityPage() {
  const [swaps, setSwaps] = useState<SkillSwap[]>(MOCK_SKILL_SWAPS)
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set())
  const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set())
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const { user } = useAuth()
  const router = useRouter()
  const formatRelative = (date: Date) => {
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const mins = Math.floor(diffMs / (1000 * 60))
    const hours = Math.floor(mins / 60)
    const days = Math.floor(hours / 24)
    if (mins < 1) return "Just now"
    if (mins < 60) return `${mins}m`
    if (hours < 24) return `${hours}h`
    return `${days}d`
  }
  const sortedSwaps = useMemo(() => (
    [...swaps].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  ), [swaps])

  const handleLike = (id: string) => {
    if (!user) {
      router.push("/login")
      return
    }
    const isLiked = likedIds.has(id)
    const nextLiked = new Set(likedIds)
    if (isLiked) nextLiked.delete(id); else nextLiked.add(id)
    setLikedIds(nextLiked)
    setSwaps(prev => prev.map(s => s.id === id ? { ...s, likes: s.likes + (isLiked ? -1 : 1) } : s))
  }

  const toggleComments = (id: string) => {
    if (!user) {
      router.push("/login")
      return
    }
    const next = new Set(expandedComments)
    if (next.has(id)) next.delete(id); else next.add(id)
    setExpandedComments(next)
  }

  const addComment = (id: string, text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    if (!user) {
      router.push("/login")
      return
    }
    setSwaps(prev => prev.map(s => s.id === id ? {
      ...s,
      comments: [
        ...s.comments,
        {
          id: `c-${Date.now()}`,
          author: user.name ?? "You",
          avatar: user.name ? user.name.split(" ").map(p => p[0]).join("").slice(0,2).toUpperCase() : "YY",
          text: trimmed,
          createdAt: new Date(),
        }
      ]
    } : s))
  }

  const sharePost = async (id: string) => {
    const href = typeof window !== "undefined" ? `${window.location.origin}/community#${id}` : `/community#${id}`
    try {
      await navigator.clipboard.writeText(href)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 1500)
    } catch {
      // ignore
    }
  }

  return (
    <div>
      <Header />
      <section className="py-10">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Community Feed</h1>
          <p className="text-muted-foreground mb-6">
            See what peers are offering to teach and what they want to learn.
          </p>

          {/* Feed */}
          <div className="mt-8 space-y-4 max-w-3xl">
            {sortedSwaps.map((s) => (
              <Card key={s.id} className="hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="h-10 w-10 rounded-full bg-secondary/10 flex items-center justify-center">
                        <span className="text-sm font-semibold text-secondary">{s.avatar || "AN"}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold">{s.name}</p>
                          <span className="text-xs text-muted-foreground">• {formatRelative(s.createdAt)}</span>
                        </div>
                        {s.note && <p className="text-sm text-muted-foreground">{s.note}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" aria-label="Share" onClick={() => sharePost(s.id)}>
                        <Share2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="font-medium mb-2">Skills offered</p>
                      <div className="flex flex-wrap gap-2">
                        {s.offered.map((o, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">
                            {o}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="font-medium mb-2">Skills wanted</p>
                      <div className="flex flex-wrap gap-2">
                        {s.wanted.map((w, i) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            {w}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Engagement counts */}
                  <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <span>{s.likes} likes</span>
                    </div>
                    <button className="hover:underline" onClick={() => toggleComments(s.id)}>
                      {expandedComments.has(s.id) ? `${s.comments.length} comments` : `View ${s.comments.length} comments`}
                    </button>
                  </div>

                  {/* Actions row */}
                  <div className="mt-2 border-t py-2 flex items-center justify-around text-sm">
                    <button
                      className={`flex items-center gap-2 px-2 py-1 rounded hover:bg-muted ${likedIds.has(s.id) ? "text-primary" : ""}`}
                      onClick={() => handleLike(s.id)}
                    >
                      <ThumbsUp className="h-4 w-4" />
                      {likedIds.has(s.id) ? "Liked" : "Like"}
                    </button>
                    <button
                      className="flex items-center gap-2 px-2 py-1 rounded hover:bg-muted"
                      onClick={() => toggleComments(s.id)}
                    >
                      <MessageSquare className="h-4 w-4" />
                      Comment
                    </button>
                    <button
                      className="flex items-center gap-2 px-2 py-1 rounded hover:bg-muted"
                      onClick={() => sharePost(s.id)}
                    >
                      <Share2 className="h-4 w-4" />
                      Share
                    </button>
                  </div>

                  {/* Comments section */}
                  {expandedComments.has(s.id) && (
                    <div className="mt-3 space-y-3">
                      {s.comments.map((c) => (
                        <div key={c.id} className="flex items-start gap-3">
                          <div className="h-8 w-8 rounded-full bg-secondary/10 flex items-center justify-center">
                            <span className="text-xs font-semibold text-secondary">{c.avatar || "US"}</span>
                          </div>
                          <div className="bg-muted/30 rounded px-3 py-2">
                            <p className="text-sm"><span className="font-semibold">{c.author}</span> <span className="text-muted-foreground">• {formatRelative(c.createdAt)}</span></p>
                            <p className="text-sm">{c.text}</p>
                          </div>
                        </div>
                      ))}
                      {user && (
                        <CommentComposer onSubmit={(txt) => addComment(s.id, txt)} />
                      )}
                      {!user && (
                        <div className="text-xs text-muted-foreground">Log in to write a comment.</div>
                      )}
                    </div>
                  )}

                  {/* Copied toast */}
                  {copiedId === s.id && (
                    <div className="mt-3 text-xs text-green-600">Link copied!</div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

function CommentComposer({ onSubmit }: { onSubmit: (text: string) => void }) {
  const [value, setValue] = useState("")
  return (
    <form
      className="flex items-center gap-2"
      onSubmit={(e) => { e.preventDefault(); onSubmit(value); setValue("") }}
    >
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Write a comment..."
        className="flex-1 text-sm px-3 py-2 rounded border"
      />
      <Button type="submit" size="sm" variant="secondary">Post</Button>
    </form>
  )
}
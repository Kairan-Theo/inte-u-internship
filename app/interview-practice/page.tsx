"use client"

import { useEffect, useRef, useState } from "react"
import { Header } from "@/components/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { Camera, CameraOff, Mic, MicOff, Phone, PhoneOff, Volume2, VolumeX } from "lucide-react"

export default function InterviewPracticePage() {
  const localVideoRef = useRef<HTMLVideoElement | null>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [started, setStarted] = useState(false)
  const [muted, setMuted] = useState(false)
  const [cameraOn, setCameraOn] = useState(true)
  const [aiVoiceOn, setAiVoiceOn] = useState(true)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [voiceUri, setVoiceUri] = useState<string | null>(null)
  const [voiceRate, setVoiceRate] = useState(0.95)
  const [voicePitch, setVoicePitch] = useState(1.0)
  const [topic, setTopic] = useState("Software Engineering")
  const [level, setLevel] = useState("Junior")
  const [notes, setNotes] = useState("")
  const [currentQuestion, setCurrentQuestion] = useState<string | null>(null)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [rotationComplete, setRotationComplete] = useState(false)
  const [showResultModal, setShowResultModal] = useState(false)
  const [resultLoading, setResultLoading] = useState(false)
  const [resultText, setResultText] = useState<string>("")
  const [answers, setAnswers] = useState<string[]>([])
  const [aiReplies, setAiReplies] = useState<string[]>([])
  const [listening, setListening] = useState(false)
  const [lastUtterance, setLastUtterance] = useState<string | null>(null)
  const [interimUtterance, setInterimUtterance] = useState<string>("")
  const [aiLastResponse, setAiLastResponse] = useState<string | null>(null)
  const [aiThinking, setAiThinking] = useState(false)
  const [typedText, setTypedText] = useState("")
  const recognitionRef = useRef<any>(null)
  const finalBufferRef = useRef<string>("")
  const apiAbortRef = useRef<AbortController | null>(null)
  const { user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!user) return
    if (user.role === "student" && !user.isPremium) {
      router.replace("/student/get-premium")
    }
  }, [user, router])

  const questions = getQuestions(topic, level)

  // Load available speech synthesis voices and set a default
  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return
    const synth = window.speechSynthesis
    const loadVoices = () => {
      const list = synth.getVoices()
      setVoices(list)
      if (!voiceUri && list.length > 0) setVoiceUri(list[0].voiceURI)
    }
    loadVoices()
    synth.onvoiceschanged = loadVoices
    return () => {
      synth.onvoiceschanged = null
    }
  }, [voiceUri])

  useEffect(() => {
    if (started && questions.length > 0) {
      setRotationComplete(false)
      setCurrentQuestion(questions[questionIndex % questions.length])
      let rotations = 0
      const id = setInterval(() => {
        setQuestionIndex((i) => {
          const next = (i + 1) % questions.length
          setCurrentQuestion(questions[next])
          if (aiVoiceOn) speak(questions[next])
          rotations += 1
          if (rotations >= questions.length - 1) {
            clearInterval(id)
            setRotationComplete(true)
            setShowResultModal(true)
            setResultLoading(true)
            setTimeout(() => {
              const totalQuestions = questions.length
              const answered = answers.length
              const words = answers.join(" ").trim().split(/\s+/).filter(Boolean).length
              setResultText(`You answered ${answered} of ${totalQuestions} questions. Total words spoken: ${words}.`)
              setResultLoading(false)
            }, 3000)
          }
          return next
        })
      }, 10_000) // rotate question every 10s
      return () => clearInterval(id)
    }
  }, [started, questions, aiVoiceOn])

  const speak = (text: string) => {
    if (typeof window === "undefined") return
    const synth = window.speechSynthesis
    if (!synth || !aiVoiceOn) return
    const utter = new SpeechSynthesisUtterance(text)
    utter.rate = voiceRate
    utter.pitch = voicePitch
    const chosen = voices.find((v) => v.voiceURI === voiceUri)
    if (chosen) utter.voice = chosen
    synth.cancel() // replace any ongoing speech
    synth.speak(utter)
  }

  const startInterview = async () => {
    if (!user) {
      router.push("/login")
      return
    }
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      setStream(media)
      setStarted(true)
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = media
        await localVideoRef.current.play().catch(() => {})
      }
      // Trigger the first spoken question
      if (questions.length > 0 && aiVoiceOn) speak(questions[0])
      // Auto-start AI listening if the browser supports SpeechRecognition
      if (typeof window !== "undefined") {
        const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
        if (SR) {
          setListening(true)
          startListening()
        }
      }
    } catch (e) {
      console.error(e)
    }
  }

  const endInterview = () => {
    setStarted(false)
    setListening(false)
    setCurrentQuestion(null)
    setQuestionIndex(0)
    stream?.getTracks().forEach((t) => t.stop())
    setStream(null)
    stopListening()
    setInterimUtterance("")
    setLastUtterance(null)
    setAiLastResponse(null)
  }

  const toggleMute = () => {
    if (!stream) return
    const audioTracks = stream.getAudioTracks()
    audioTracks.forEach((t) => (t.enabled = !t.enabled))
    setMuted((m) => !m)
  }

  const toggleCamera = () => {
    if (!stream) return
    const videoTracks = stream.getVideoTracks()
    videoTracks.forEach((t) => (t.enabled = !t.enabled))
    setCameraOn((c) => !c)
  }

  const toggleVoice = () => {
    setAiVoiceOn((v) => {
      const next = !v
      if (!next && typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel()
      }
      return next
    })
  }

  const startListening = () => {
    if (typeof window === "undefined") return
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SR) return
    const recognition = new SR()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = "en-US"

    recognition.onresult = (event: any) => {
      let finalText = ""
      let interimText = ""
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i]
        if (res.isFinal) {
          finalText += res[0].transcript
        } else {
          interimText += res[0].transcript
        }
      }
      if (interimText) setInterimUtterance(interimText)
      if (finalText) {
        // Accumulate final segments; reply will be triggered on end-of-speech
        finalBufferRef.current = `${finalBufferRef.current} ${finalText}`.trim()
      }
    }

    recognition.onend = () => {
      // Only respond when speech segment ends
      const buffered = finalBufferRef.current.trim()
      if (buffered) {
        setInterimUtterance("")
        setLastUtterance(buffered)
        onUserSpoken(buffered)
        finalBufferRef.current = ""
      }
      // Auto-restart while listening and interview active
      if (listening && started) {
        try {
          recognition.start()
        } catch {}
      }
    }

    recognition.onerror = () => {
      // Swallow errors silently for demo purposes
    }

    recognitionRef.current = recognition
    try {
      recognition.start()
    } catch {}
  }

  const stopListening = () => {
    const rec = recognitionRef.current
    if (rec) {
      try {
        rec.onend = null
        rec.stop()
      } catch {}
    }
    recognitionRef.current = null
    finalBufferRef.current = ""
  }

  const toggleListening = () => {
    setListening((prev) => {
      const next = !prev
      if (next && started) startListening()
      if (!next) stopListening()
      return next
    })
  }

  const onUserSpoken = (text: string) => {
    setAnswers((prev) => [...prev, text])
    // Cancel any in-flight requests
    if (apiAbortRef.current) {
      try { apiAbortRef.current.abort() } catch {}
    }
    const controller = new AbortController()
    apiAbortRef.current = controller
    setAiThinking(true)

    fetch("/api/interview-ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, topic, level, currentQuestion, notes }),
      signal: controller.signal,
    })
      .then(async (r) => {
        if (!r.ok) throw new Error(`API error: ${r.status}`)
        const data = await r.json()
        const reply: string = (data?.reply || "").trim()
        if (reply) {
          const combinedReply = `You said: "${text}". ${reply}`
          setAiLastResponse(combinedReply)
          setAiReplies((prev) => [...prev, combinedReply])
          if (aiVoiceOn) speak(combinedReply)
        }
      })
      .catch(() => {
        // Fallback to local heuristic
        const response = generateAiResponse(text, topic, level, currentQuestion)
        const combinedResponse = `You said: "${text}". ${response}`
        setAiLastResponse(combinedResponse)
        setAiReplies((prev) => [...prev, combinedResponse])
        if (aiVoiceOn) speak(combinedResponse)
      })
      .finally(() => {
        setAiThinking(false)
      })
  }

  const generateAiResponse = (userText: string, t: string, l: string, currentQ: string | null): string => {
    const lower = userText.toLowerCase()
    if (currentQ && lower.includes("complex") || lower.includes("trade-off") || lower.includes("tradeoff")) {
      return "That’s helpful. Could you expand on the specific trade-offs and how you evaluated them?"
    }
    if (lower.includes("team") || lower.includes("collaborat")) {
      return "Thanks. What role did you play within the team, and how did you handle differing opinions?"
    }
    if (lower.includes("performance") || lower.includes("optimization")) {
      return "Interesting. What metrics did you track to validate performance improvements, and what were the constraints?"
    }
    if (t === "Data Science") {
      return "Good walkthrough. How did you ensure your validation strategy avoided leakage, and why those metrics?"
    }
    if (t === "Product Management") {
      return "Thanks. Which stakeholders were most critical, and how did you align success metrics across them?"
    }
    if (t === "UI/UX Design") {
      return "Great. How did accessibility requirements influence key design decisions, and how did you validate them?"
    }
    // Default follow-up
    return "Thanks for the answer. Could you walk me through the key decisions and their impact?"
  }

  return (
    <div>
      <Header />
      <section className="py-8">
        <div className="max-w-6xl mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">AI Interview Practice</h1>
          <p className="text-muted-foreground mb-6">Practice with a simulated interviewer over video, tailored to your role and level.</p>

          <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
            {/* Left rail: setup */}
              <Card>
                <CardHeader>
                  <CardTitle>Session Setup</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Target Role</label>
                  <select
                    className="mt-1 w-full border rounded px-3 py-2 text-sm"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                  >
                    <option>Software Engineering</option>
                    <option>Data Science</option>
                    <option>Product Management</option>
                    <option>UI/UX Design</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Level</label>
                  <select
                    className="mt-1 w-full border rounded px-3 py-2 text-sm"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                  >
                    <option>Intern</option>
                    <option>Junior</option>
                    <option>Mid</option>
                    <option>Senior</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Session Notes</label>
                  <textarea
                    className="mt-1 w-full border rounded px-3 py-2 text-sm"
                    rows={5}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Write points you want to cover or self-reminders."
                  />
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <Badge variant="secondary">Video</Badge>
                  <Badge variant="secondary">Audio</Badge>
                  <Badge variant="outline">Mock AI</Badge>
                </div>
                <div className="pt-2 border-t space-y-3">
                  <p className="text-sm font-medium">AI Voice</p>
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <label className="text-xs text-muted-foreground">Voice</label>
                      <select
                        className="mt-1 w-full border rounded px-3 py-2 text-sm"
                        value={voiceUri ?? ""}
                        onChange={(e) => setVoiceUri(e.target.value)}
                      >
                        {voices.length === 0 ? (
                          <option value="">Loading voices…</option>
                        ) : (
                          voices.map((v) => (
                            <option key={v.voiceURI} value={v.voiceURI}>
                              {v.name} ({v.lang})
                            </option>
                          ))
                        )}
                      </select>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <label className="text-xs text-muted-foreground">Rate: {voiceRate.toFixed(2)}</label>
                        <input
                          type="range"
                          min={0.5}
                          max={1.5}
                          step={0.05}
                          value={voiceRate}
                          onChange={(e) => setVoiceRate(parseFloat(e.target.value))}
                          className="w-full"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="text-xs text-muted-foreground">Pitch: {voicePitch.toFixed(2)}</label>
                        <input
                          type="range"
                          min={0.5}
                          max={2}
                          step={0.05}
                          value={voicePitch}
                          onChange={(e) => setVoicePitch(parseFloat(e.target.value))}
                          className="w-full"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
              </Card>

            {/* Main: video and controls */}
            <div className="space-y-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-medium">You</p>
                        <span className="text-xs text-muted-foreground">{cameraOn ? "Camera On" : "Camera Off"}</span>
                      </div>
                      <video ref={localVideoRef} className="w-full h-64 bg-black rounded" playsInline />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-medium">AI Interviewer</p>
                        <span className="text-xs text-muted-foreground">Voice only</span>
                      </div>
                      <div className="w-full h-64 rounded border bg-muted/30 flex items-center justify-center">
                        <div className="text-center">
                          <div className="text-sm mb-2">{aiVoiceOn ? "Speaking questions" : "Voice muted"}</div>
                          <div className="text-xs text-muted-foreground">Camera disabled for interviewer</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {!started ? (
                      <Button onClick={startInterview}>
                        <Phone className="h-4 w-4 mr-2" /> Start Interview
                      </Button>
                    ) : (
                      <Button variant="destructive" onClick={endInterview}>
                        <PhoneOff className="h-4 w-4 mr-2" /> End Interview
                      </Button>
                    )}
                    <Button variant="outline" onClick={toggleMute} disabled={!started}>
                      {muted ? <MicOff className="h-4 w-4 mr-2" /> : <Mic className="h-4 w-4 mr-2" />} {muted ? "Unmute" : "Mute"}
                    </Button>
                    <Button variant="outline" onClick={toggleCamera} disabled={!started}>
                      {cameraOn ? <CameraOff className="h-4 w-4 mr-2" /> : <Camera className="h-4 w-4 mr-2" />} {cameraOn ? "Turn Camera Off" : "Turn Camera On"}
                    </Button>
                    <Button variant="outline" onClick={toggleVoice}>
                      {aiVoiceOn ? <VolumeX className="h-4 w-4 mr-2" /> : <Volume2 className="h-4 w-4 mr-2" />} {aiVoiceOn ? "Mute AI" : "Unmute AI"}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Interview Prompts</CardTitle>
                </CardHeader>
                <CardContent>
                  {currentQuestion ? (
                    <div className="space-y-2">
                      <p className="text-sm">Current question:</p>
                      <div className="p-2 rounded border bg-muted/30 text-sm">{currentQuestion}</div>
                      <div className="flex items-center gap-2 mt-2">
                        <Button size="sm" variant="outline" onClick={() => aiVoiceOn && currentQuestion && speak(currentQuestion!)}>
                          Replay question
                        </Button>
                        <span className="text-xs text-muted-foreground">Questions rotate every 10 seconds and stop after all are shown.</span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Start the interview to begin receiving questions.</p>
                  )}
                  <div className="mt-4">
                    <p className="text-sm font-medium mb-2">Upcoming questions</p>
                    <ul className="list-disc pl-5 text-sm space-y-1">
                      {questions.slice((questionIndex + 1) % questions.length).slice(0, 5).map((q, i) => (
                        <li key={i}>{q}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium mb-2">Last answer heard</p>
                      <div className="p-2 rounded border bg-muted/30 min-h-[40px] text-sm">
                        {lastUtterance ? (
                          <span>{lastUtterance}</span>
                        ) : interimUtterance ? (
                          <span className="text-muted-foreground">{interimUtterance}</span>
                        ) : (
                          <span className="text-muted-foreground">No speech captured yet.</span>
                        )}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-2">AI follow-up</p>
                      <div className="p-2 rounded border bg-muted/30 min-h-[40px] text-sm">
                        {aiThinking ? (
                          <span className="text-muted-foreground">Thinking…</span>
                        ) : aiLastResponse ? (
                          <span>{aiLastResponse}</span>
                        ) : (
                          <span className="text-muted-foreground">Awaiting your answer…</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="mt-6">
                    <p className="text-sm font-medium mb-2">Type your message</p>
                    <form
                      className="flex items-center gap-2"
                      onSubmit={(e) => {
                        e.preventDefault()
                        const t = typedText.trim()
                        if (!t) return
                        setInterimUtterance("")
                        setLastUtterance(t)
                        onUserSpoken(t)
                        setTypedText("")
                      }}
                    >
                      <Input
                        value={typedText}
                        onChange={(e) => setTypedText(e.target.value)}
                        placeholder={started ? "Type your answer or question…" : "Start the interview to enable typed input"}
                        disabled={!started}
                      />
                      <Button type="submit" disabled={!started || aiThinking}>Send</Button>
                    </form>
                    {!started && (
                      <p className="mt-2 text-xs text-muted-foreground">Start the interview to send typed messages.</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
      {showResultModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Interview Practice Result</CardTitle>
            </CardHeader>
            <CardContent>
              {resultLoading ? (
                <div className="text-center py-8">
                  <div className="w-10 h-10 border-4 border-muted-foreground border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                  <p className="text-sm text-muted-foreground">Compiling your results…</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm">{resultText}</p>
                  <div className="text-xs text-muted-foreground">
                    <p>Questions asked: {questions.length}</p>
                    <p>Answers captured: {answers.length}</p>
                    <p>AI follow-ups: {aiReplies.length}</p>
                  </div>
                  <div className="flex justify-end">
                    <Button onClick={() => setShowResultModal(false)}>Close</Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

function getQuestions(topic: string, level: string): string[] {
  const base = {
    "Software Engineering": [
      "Tell me about a challenging bug you fixed recently.",
      "How do you approach code reviews and maintain code quality?",
      "Explain time complexity of your preferred sorting algorithm.",
      "Describe a system you designed. What were the trade-offs?",
      "How do you handle disagreements within a team?",
    ],
    "Data Science": [
      "Walk me through a model you built end-to-end.",
      "How do you prevent data leakage?",
      "Explain bias-variance trade-off.",
      "How do you choose evaluation metrics?",
      "Describe feature engineering for tabular data.",
    ],
    "Product Management": [
      "Tell me about a product you shipped and its impact.",
      "How do you prioritize a roadmap?",
      "Walk me through your discovery process.",
      "How do you define and measure success?",
      "Describe handling stakeholder conflicts.",
    ],
    "UI/UX Design": [
      "Walk me through your design process for a recent project.",
      "How do you conduct usability testing?",
      "Explain accessibility considerations in your work.",
      "How do you hand off designs to engineering?",
      "Describe a time feedback changed your approach.",
    ],
  } as const

  const levelIntro = level === "Intern" ? "Entry-level focus: " : level === "Junior" ? "Foundations: " : level === "Mid" ? "Depth: " : "Leadership: "
  return base[topic].map((q) => `${levelIntro}${q}`)
}

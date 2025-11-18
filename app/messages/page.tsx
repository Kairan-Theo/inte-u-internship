"use client"
//studentside
import { useState } from "react"
import { Header } from "@/components/header"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Send, Search, Languages, Paperclip, MoreVertical } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { CompanyHeader } from "@/components/company_header"

interface Message {
  id: string
  senderId: string
  senderName: string
  content: string
  translatedContent?: string
  timestamp: Date
  isTranslated: boolean
  originalLanguage: "en" | "th"
}

interface Conversation {
  id: string
  participantId: string
  participantName: string
  participantRole: "student" | "company"
  participantAvatar: string
  lastMessage: string
  lastMessageTime: Date
  unreadCount: number
  jobTitle?: string
}

export default function MessagesPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)
  const [messageInput, setMessageInput] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [showTranslation, setShowTranslation] = useState(false)

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  if (isLoading || !user) {
    return null
  }

  // Mock data
  const conversations: Conversation[] =
    user.role === "student"
      ? [
          {
            id: "1",
            participantId: "company1",
            participantName: "TechCorp Thailand",
            participantRole: "company",
            participantAvatar: "TC",
            lastMessage: "We would like to schedule an interview with you.",
            lastMessageTime: new Date("2025-01-22T14:30:00"),
            unreadCount: 2,
            jobTitle: "Software Engineering Intern",
          },
          {
            id: "2",
            participantId: "company2",
            participantName: "Creative Studio",
            participantRole: "company",
            participantAvatar: "CS",
            lastMessage: "Thank you for your application!",
            lastMessageTime: new Date("2025-01-21T10:15:00"),
            unreadCount: 0,
            jobTitle: "UX/UI Design Intern",
          },
          {
            id: "3",
            participantId: "company3",
            participantName: "Analytics Co.",
            participantRole: "company",
            participantAvatar: "AC",
            lastMessage: "Congratulations! We are pleased to offer you the position.",
            lastMessageTime: new Date("2025-01-20T16:45:00"),
            unreadCount: 1,
            jobTitle: "Data Science Intern",
          },
        ]
      : [
          {
            id: "1",
            participantId: "student1",
            participantName: "Somchai Prasert",
            participantRole: "student",
            participantAvatar: "SP",
            lastMessage: "Thank you for considering my application.",
            lastMessageTime: new Date("2025-01-22T14:30:00"),
            unreadCount: 1,
            jobTitle: "Software Engineering Intern",
          },
          {
            id: "2",
            participantId: "student2",
            participantName: "Nattaya Wong",
            participantRole: "student",
            participantAvatar: "NW",
            lastMessage: "I am available for an interview next week.",
            lastMessageTime: new Date("2025-01-21T10:15:00"),
            unreadCount: 0,
            jobTitle: "UX/UI Design Intern",
          },
        ]

  const mockMessages: { [key: string]: Message[] } = {
    "1": [
      {
        id: "1",
        senderId: user.role === "student" ? "company1" : "student1",
        senderName: user.role === "student" ? "TechCorp Thailand" : "Somchai Prasert",
        content: "Hello! Thank you for applying to our Software Engineering Intern position.",
        translatedContent: "สวัสดีครับ! ขอบคุณที่สมัครตำแหน่ง Software Engineering Intern ของเรา",
        timestamp: new Date("2025-01-22T10:00:00"),
        isTranslated: false,
        originalLanguage: "en",
      },
      {
        id: "2",
        senderId: user.id,
        senderName: user.name,
        content: "Thank you for reaching out! I am very excited about this opportunity.",
        timestamp: new Date("2025-01-22T10:30:00"),
        isTranslated: false,
        originalLanguage: "en",
      },
      {
        id: "3",
        senderId: user.role === "student" ? "company1" : "student1",
        senderName: user.role === "student" ? "TechCorp Thailand" : "Somchai Prasert",
        content: "We would like to schedule an interview with you. Are you available next Wednesday at 2 PM?",
        translatedContent: "เราอยากนัดสัมภาษณ์กับคุณครับ คุณว่างวันพุธหน้าเวลา 14:00 น. ไหมครับ?",
        timestamp: new Date("2025-01-22T14:30:00"),
        isTranslated: false,
        originalLanguage: "en",
      },
    ],
    "2": [
      {
        id: "1",
        senderId: user.role === "student" ? "company2" : "student2",
        senderName: user.role === "student" ? "Creative Studio" : "Nattaya Wong",
        content: "Thank you for your application to the UX/UI Design Intern position!",
        timestamp: new Date("2025-01-21T10:15:00"),
        isTranslated: false,
        originalLanguage: "en",
      },
    ],
    "3": [
      {
        id: "1",
        senderId: user.role === "student" ? "company3" : "student1",
        senderName: user.role === "student" ? "Analytics Co." : "Somchai Prasert",
        content: "Congratulations! We are pleased to offer you the Data Science Intern position.",
        translatedContent: "ยินดีด้วยครับ! เรายินดีที่จะเสนอตำแหน่ง Data Science Intern ให้กับคุณ",
        timestamp: new Date("2025-01-20T16:45:00"),
        isTranslated: false,
        originalLanguage: "en",
      },
    ],
  }

  const filteredConversations = conversations.filter(
    (conv) =>
      conv.participantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.jobTitle?.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const selectedConv = conversations.find((c) => c.id === selectedConversation)
  const messages = selectedConversation ? mockMessages[selectedConversation] || [] : []

  const handleSendMessage = () => {
    if (messageInput.trim()) {
      // In a real app, this would send the message via API
      console.log("[v0] Sending message:", messageInput)
      setMessageInput("")
    }
  }

  const formatTime = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (days === 0) {
      return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
    } else if (days === 1) {
      return "Yesterday"
    } else if (days < 7) {
      return date.toLocaleDateString("en-US", { weekday: "short" })
    } else {
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {user.role === "student" ? <Header /> : <CompanyHeader />}

      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-8 h-[calc(100vh-8rem)]">
          <div className="h-full grid grid-cols-12 gap-4">
            {/* Conversations List */}
            <Card className="col-span-12 md:col-span-4 flex flex-col h-full">
              <div className="p-4 border-b">
                <h2 className="text-xl font-bold mb-4">Messages</h2>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search conversations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <ScrollArea className="flex-1">
                <div className="p-2">
                  {filteredConversations.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">No conversations found</div>
                  ) : (
                    filteredConversations.map((conv) => (
                      <div
                        key={conv.id}
                        onClick={() => setSelectedConversation(conv.id)}
                        className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors mb-1 ${
                          selectedConversation === conv.id ? "bg-primary/10 border border-primary/20" : "hover:bg-muted"
                        }`}
                      >
                        <Avatar className="h-12 w-12 flex-shrink-0">
                          <AvatarImage
                            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${conv.participantName}`}
                          />
                          <AvatarFallback>{conv.participantAvatar}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h3 className="font-semibold text-sm truncate">{conv.participantName}</h3>
                            <span className="text-xs text-muted-foreground flex-shrink-0 ml-2">
                              {formatTime(conv.lastMessageTime)}
                            </span>
                          </div>
                          {conv.jobTitle && (
                            <p className="text-xs text-muted-foreground mb-1 truncate">{conv.jobTitle}</p>
                          )}
                          <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground truncate">{conv.lastMessage}</p>
                            {conv.unreadCount > 0 && (
                              <Badge
                                variant="default"
                                className="ml-2 h-5 w-5 rounded-full p-0 flex items-center justify-center"
                              >
                                {conv.unreadCount}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </Card>

            {/* Chat Area */}
            <Card className="col-span-12 md:col-span-8 flex flex-col h-full">
              {selectedConv ? (
                <>
                  {/* Chat Header */}
                  <div className="p-4 border-b flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage
                          src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedConv.participantName}`}
                        />
                        <AvatarFallback>{selectedConv.participantAvatar}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold">{selectedConv.participantName}</h3>
                        {selectedConv.jobTitle && (
                          <p className="text-xs text-muted-foreground">{selectedConv.jobTitle}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowTranslation(!showTranslation)}
                        className={showTranslation ? "bg-primary/10" : ""}
                      >
                        <Languages className="h-4 w-4 mr-2" />
                        {showTranslation ? "Hide" : "Show"} Translation
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>View Profile</DropdownMenuItem>
                          <DropdownMenuItem>View Job Posting</DropdownMenuItem>
                          <DropdownMenuItem>Archive Conversation</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  {/* Messages */}
                  <ScrollArea className="flex-1 p-4">
                    <div className="space-y-4">
                      {messages.map((message) => {
                        const isOwnMessage = message.senderId === user.id
                        return (
                          <div
                            key={message.id}
                            className={`flex gap-3 ${isOwnMessage ? "flex-row-reverse" : "flex-row"}`}
                          >
                            <Avatar className="h-8 w-8 flex-shrink-0">
                              <AvatarImage
                                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${message.senderName}`}
                              />
                              <AvatarFallback>{message.senderName.charAt(0).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div className={`flex flex-col max-w-[70%] ${isOwnMessage ? "items-end" : "items-start"}`}>
                              <div
                                className={`rounded-2xl px-4 py-2 ${
                                  isOwnMessage ? "bg-primary text-primary-foreground" : "bg-muted"
                                }`}
                              >
                                <p className="text-sm leading-relaxed">{message.content}</p>
                                {showTranslation && message.translatedContent && (
                                  <>
                                    <Separator className="my-2" />
                                    <div className="flex items-start gap-2">
                                      <Languages className="h-3 w-3 mt-1 flex-shrink-0" />
                                      <p className="text-xs leading-relaxed opacity-90">{message.translatedContent}</p>
                                    </div>
                                  </>
                                )}
                              </div>
                              <span className="text-xs text-muted-foreground mt-1">
                                {formatTime(message.timestamp)}
                              </span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </ScrollArea>

                  {/* Message Input */}
                  <div className="p-4 border-t">
                    <div className="flex gap-2">
                      <Button variant="outline" size="icon">
                        <Paperclip className="h-4 w-4" />
                      </Button>
                      <Input
                        placeholder="Type your message..."
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault()
                            handleSendMessage()
                          }
                        }}
                        className="flex-1"
                      />
                      <Button onClick={handleSendMessage} disabled={!messageInput.trim()}>
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      Press Enter to send • Messages are automatically translated between Thai and English
                    </p>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                      <Languages className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">Select a Conversation</h3>
                    <p className="text-muted-foreground text-sm">
                      Choose a conversation from the list to start messaging
                    </p>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

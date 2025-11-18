export interface CommentItem {
  id: string
  author: string
  avatar?: string
  text: string
  createdAt: Date
}

export interface SkillSwap {
  id: string
  name: string
  avatar?: string
  offered: string[]
  wanted: string[]
  note?: string
  createdAt: Date
  likes: number
  comments: CommentItem[]
}

export const MOCK_SKILL_SWAPS: SkillSwap[] = [
  {
    id: "s1",
    name: "Somchai Prasert",
    avatar: "SP",
    offered: ["Python Basics", "Git & GitHub"],
    wanted: ["React", "TypeScript"],
    note: "I can run a weekend Python starter session.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6),
    likes: 12,
    comments: [
      {
        id: "c1",
        author: "Nattaya Wong",
        avatar: "NW",
        text: "That sounds great! I’d love to join the session.",
        createdAt: new Date(Date.now() - 1000 * 60 * 30),
      },
      {
        id: "c2",
        author: "Ananda Chai",
        avatar: "AC",
        text: "Do you cover virtual environments and basic packaging?",
        createdAt: new Date(Date.now() - 1000 * 60 * 20),
      },
    ],
  },
  {
    id: "s2",
    name: "Nattaya Wong",
    avatar: "NW",
    offered: ["UI/UX Fundamentals", "Figma"],
    wanted: ["Next.js", "APIs"],
    note: "Happy to review portfolios and teach design systems.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
    likes: 34,
    comments: [
      {
        id: "c3",
        author: "Somchai Prasert",
        avatar: "SP",
        text: "Could you also share a few good UI audit checklists?",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
      },
    ],
  },
  {
    id: "s3",
    name: "Ananda Chai",
    avatar: "AC",
    offered: ["SQL", "Data Visualization"],
    wanted: ["Docker", "CI/CD"],
    note: "Can help with analytics dashboards and basic statistics.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
    likes: 5,
    comments: [],
  },
]
export interface Job {
  id: string
  title: string
  company: string
  companyLogo?: string
  location: string
  type: "Full-time" | "Part-time" | "Remote" | "Hybrid"
  salary: string
  description: string
  requirements: string[]
  responsibilities: string[]
  tags: string[]
  postedAt: Date
  applicants: number
  category: string
  visa_support: boolean
}

export const MOCK_JOBS: Job[] = [
  {
    id: "1",
    title: "Software Engineering Intern",
    company: "TechCorp Thailand",
    location: "Bangkok",
    type: "Full-time",
    salary: "15,000 - 20,000 THB/month",
    description:
      "Join our engineering team to build cutting-edge web applications using modern technologies. You will work alongside experienced developers on real projects that impact thousands of users.",
    requirements: [
      "Currently pursuing a degree in Computer Science or related field",
      "Strong knowledge of JavaScript/TypeScript",
      "Familiarity with React or Vue.js",
      "Understanding of REST APIs",
      "Good problem-solving skills",
    ],
    responsibilities: [
      "Develop and maintain web applications",
      "Collaborate with the design team",
      "Write clean, maintainable code",
      "Participate in code reviews",
      "Learn new technologies and best practices",
    ],
    tags: ["React", "Node.js", "TypeScript", "MongoDB"],
    postedAt: new Date("2025-01-15"),
    applicants: 24,
    category: "Engineering",
    visa_support: true,
  },
  {
    id: "2",
    title: "UX/UI Design Intern",
    company: "Creative Studio",
    location: "Chiang Mai",
    type: "Part-time",
    salary: "12,000 - 18,000 THB/month",
    description:
      "Work with our design team to create beautiful and intuitive user interfaces for web and mobile applications. Perfect opportunity for creative minds passionate about user experience.",
    requirements: [
      "Portfolio demonstrating design skills",
      "Proficiency in Figma or Adobe XD",
      "Understanding of design principles",
      "Basic knowledge of HTML/CSS is a plus",
      "Strong communication skills",
    ],
    responsibilities: [
      "Create wireframes and prototypes",
      "Design user interfaces for web and mobile",
      "Conduct user research",
      "Collaborate with developers",
      "Present design concepts to stakeholders",
    ],
    tags: ["Figma", "Design Systems", "User Research", "Prototyping"],
    postedAt: new Date("2025-01-18"),
    applicants: 18,
    category: "Design",
    visa_support: false,
  },
  {
    id: "3",
    title: "Digital Marketing Intern",
    company: "Marketing Plus",
    location: "Bangkok",
    type: "Full-time",
    salary: "10,000 - 15,000 THB/month",
    description:
      "Help us drive growth through digital marketing campaigns. Learn SEO, social media marketing, and content creation while working on real campaigns for leading brands.",
    requirements: [
      "Strong interest in digital marketing",
      "Good writing skills in Thai and English",
      "Familiarity with social media platforms",
      "Basic understanding of SEO",
      "Creative thinking",
    ],
    responsibilities: [
      "Manage social media accounts",
      "Create content for various platforms",
      "Analyze campaign performance",
      "Assist in SEO optimization",
      "Support marketing campaigns",
    ],
    tags: ["SEO", "Social Media", "Analytics", "Content Creation"],
    postedAt: new Date("2025-01-20"),
    applicants: 31,
    category: "Marketing",
    visa_support: false,
  },
  {
    id: "4",
    title: "Data Science Intern",
    company: "Analytics Co.",
    location: "Bangkok",
    type: "Hybrid",
    salary: "18,000 - 25,000 THB/month",
    description:
      "Work with large datasets to extract insights and build predictive models. Great opportunity to apply machine learning and statistical analysis in real-world business scenarios.",
    requirements: [
      "Studying Data Science, Statistics, or related field",
      "Strong Python skills",
      "Knowledge of pandas, numpy, scikit-learn",
      "Understanding of statistical concepts",
      "SQL experience preferred",
    ],
    responsibilities: [
      "Analyze business data",
      "Build predictive models",
      "Create data visualizations",
      "Present findings to stakeholders",
      "Collaborate with engineering team",
    ],
    tags: ["Python", "Machine Learning", "SQL", "Data Visualization"],
    postedAt: new Date("2025-01-12"),
    applicants: 15,
    category: "Data Science",
    visa_support: true,
  },
  {
    id: "5",
    title: "Mobile Development Intern",
    company: "App Innovations",
    location: "Bangkok",
    type: "Full-time",
    salary: "16,000 - 22,000 THB/month",
    description:
      "Join our mobile team to develop innovative iOS and Android applications. Learn from experienced developers and contribute to apps used by millions of users.",
    requirements: [
      "Knowledge of React Native or Flutter",
      "Understanding of mobile app development",
      "Familiarity with Git",
      "Problem-solving mindset",
      "Portfolio of personal projects is a plus",
    ],
    responsibilities: [
      "Develop mobile applications",
      "Fix bugs and optimize performance",
      "Implement new features",
      "Work with backend APIs",
      "Participate in agile ceremonies",
    ],
    tags: ["React Native", "Flutter", "Mobile Development", "API Integration"],
    postedAt: new Date("2025-01-10"),
    applicants: 22,
    category: "Engineering",
    visa_support: true,
  },
  {
    id: "6",
    title: "Content Writer Intern",
    company: "Media House",
    location: "Remote",
    type: "Remote",
    salary: "8,000 - 12,000 THB/month",
    description:
      "Create engaging content for websites, blogs, and social media. Perfect for creative writers who want to develop their skills in content marketing and storytelling.",
    requirements: [
      "Excellent writing skills in English and Thai",
      "Creativity and attention to detail",
      "Research skills",
      "Basic SEO knowledge",
      "Portfolio of writing samples",
    ],
    responsibilities: [
      "Write blog posts and articles",
      "Create social media content",
      "Edit and proofread content",
      "Research industry trends",
      "Optimize content for SEO",
    ],
    tags: ["Content Writing", "SEO", "Social Media", "Blogging"],
    postedAt: new Date("2025-01-22"),
    applicants: 28,
    category: "Marketing",
    visa_support: false,
  },
]

export const CATEGORIES = ["All", "Engineering", "Design", "Marketing", "Data Science", "Business"]
export const JOB_TYPES = ["All", "Full-time", "Part-time", "Remote", "Hybrid"]
export const LOCATIONS = ["All", "Bangkok", "Chiang Mai", "Phuket", "Remote"]

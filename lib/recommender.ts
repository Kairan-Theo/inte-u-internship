export type ProfileInput = {
  interests: string
  skills: string
  experience: "beginner" | "intermediate" | "advanced"
  preferredField?: string
}

export type Recommendation = {
  track: string
  summary: string
  whyItFits: string[]
  keySkills: string[]
  nextSteps: string[]
  resources: { label: string; url: string }[]
  sampleRoles: string[]
}

const keywordGroups = {
  ai: [
    "ai",
    "ml",
    "machine learning",
    "deep learning",
    "nlp",
    "cv",
    "computer vision",
    "data",
    "model",
    "tensorflow",
    "pytorch",
    "sklearn",
    "python",
    "statistics",
    "linear algebra",
  ],
  data: ["analytics", "sql", "pandas", "data viz", "tableau"],
  frontend: ["frontend", "ui", "ux", "react", "next", "typescript", "tailwind"],
  backend: ["backend", "api", "node", "express", "database", "postgres", "mongo", "auth"],
  mobile: ["mobile", "android", "ios", "flutter", "react native", "swift", "kotlin"],
  devops: ["devops", "docker", "kubernetes", "ci", "cd", "aws", "gcp", "azure"],
  security: ["security", "pentest", "cybersecurity", "owasp", "threat", "zero trust"],
  product: ["product", "pm", "roadmap", "stakeholder", "metrics"],
  design: ["design", "figma", "wireframe", "prototyping", "user research"],
}

function countMatches(text: string, keywords: string[]) {
  const t = text.toLowerCase()
  return keywords.reduce((acc, k) => (t.includes(k) ? acc + 1 : acc), 0)
}

export function recommendCareerPaths(input: ProfileInput): Recommendation[] {
  const interests = input.interests.toLowerCase()
  const skills = input.skills.toLowerCase()
  const score = (group: keyof typeof keywordGroups) =>
    countMatches(interests + " " + skills, keywordGroups[group])

  const scores = {
    ai: score("ai"),
    data: score("data"),
    frontend: score("frontend"),
    backend: score("backend"),
    mobile: score("mobile"),
    devops: score("devops"),
    security: score("security"),
    product: score("product"),
    design: score("design"),
  }

  const topGroups = Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .filter(([, s]) => s > 0)
    .map(([g]) => g)

  const level = input.experience

  function levelStep(base: string) {
    if (level === "beginner") return `Start with fundamentals: ${base}`
    if (level === "intermediate") return `Build portfolio projects applying ${base}`
    return `Deepen expertise and contribute to open source using ${base}`
  }

  const recs: Recommendation[] = []

  const pushAI = () => {
    recs.push({
      track: "AI/ML Engineer",
      summary:
        "Design, train, and deploy machine learning systems for recommendations, NLP, vision, and predictive analytics.",
      whyItFits: [
        "Your interests/skills reference AI/ML and data-heavy work",
        "Strong alignment with Python, ML frameworks, and quantitative skills",
      ],
      keySkills: [
        "Python",
        "PyTorch/TensorFlow",
        "Data pipelines",
        "Statistics",
        "Linear Algebra",
        "ML Ops (deployment, monitoring)",
      ],
      nextSteps: [
        levelStep("Python + numpy/pandas, statistics, and linear algebra"),
        "Complete an end-to-end ML project (data → model → deployment)",
        "Learn PyTorch or TensorFlow; implement CNN/RNN/Transformer basics",
        "Deploy a model via FastAPI/Next.js API and document results",
      ],
      resources: [
        { label: "fast.ai Practical Deep Learning", url: "https://course.fast.ai/" },
        { label: "deeplearning.ai Machine Learning", url: "https://www.deeplearning.ai/" },
        { label: "CS50 AI", url: "https://cs50.harvard.edu/ai/" },
      ],
      sampleRoles: ["ML Engineer", "Data Scientist", "AI Research Assistant", "NLP Engineer"],
    })
  }

  const pushData = () => {
    recs.push({
      track: "Data Scientist / Analyst",
      summary:
        "Analyze data, build predictive models, and drive decisions via experiments and dashboards.",
      whyItFits: ["Interests include analytics and data tooling", "Skills mention SQL/Python/visualization"],
      keySkills: ["Python/R", "SQL", "Statistics", "Experimentation", "Visualization"],
      nextSteps: [
        levelStep("probability, hypothesis testing, and regression"),
        "Build a dashboard/story with a public dataset (Kaggle)",
        "Practice feature engineering and model evaluation",
      ],
      resources: [
        { label: "Kaggle Learn", url: "https://www.kaggle.com/learn" },
        { label: "Google Data Analytics", url: "https://www.coursera.org/professional-certificates/google-data-analytics" },
      ],
      sampleRoles: ["Data Scientist", "Data Analyst", "BI Analyst"],
    })
  }

  const pushFrontend = () => {
    recs.push({
      track: "Frontend Engineer",
      summary: "Build accessible, performant user interfaces for web and mobile web.",
      whyItFits: ["Interests mention UI/UX/design", "Skills include React/Next/Tailwind"],
      keySkills: ["HTML/CSS", "TypeScript", "React/Next.js", "Accessibility", "Testing"],
      nextSteps: [
        levelStep("TypeScript + React hooks, state, and routing"),
        "Ship a responsive app with accessibility checks",
        "Learn performance optimization and testing (Vitest/Jest)",
      ],
      resources: [
        { label: "Epic React", url: "https://epicreact.dev/" },
        { label: "Next.js Docs", url: "https://nextjs.org/docs" },
      ],
      sampleRoles: ["Frontend Engineer", "UI Engineer"],
    })
  }

  const pushBackend = () => {
    recs.push({
      track: "Backend Engineer",
      summary: "Design APIs, databases, and reliable services at scale.",
      whyItFits: ["Interests include APIs/auth/databases", "Skills reference Node/Express/SQL/NoSQL"],
      keySkills: ["API design", "Databases", "Auth", "Caching", "Testing"],
      nextSteps: [
        levelStep("REST/GraphQL, Postgres, and authentication"),
        "Build a production-ready API and document it",
        "Learn observability and error handling patterns",
      ],
      resources: [{ label: "The Pragmatic Programmer", url: "https://pragprog.com/" }],
      sampleRoles: ["Backend Engineer", "Platform Engineer"],
    })
  }

  const pushDevOps = () => {
    recs.push({
      track: "DevOps / SRE",
      summary: "Automate deployments, ensure reliability, and optimize infrastructure.",
      whyItFits: ["Interests mention CI/CD, cloud, containers"],
      keySkills: ["Linux", "Docker", "Kubernetes", "Cloud", "Monitoring"],
      nextSteps: [levelStep("containers, CI pipelines, and infra as code"), "Deploy apps using Docker + a cloud provider"],
      resources: [{ label: "Google SRE Book", url: "https://sre.google/books/" }],
      sampleRoles: ["DevOps Engineer", "SRE"],
    })
  }

  const pushSecurity = () => {
    recs.push({
      track: "Cybersecurity Engineer",
      summary: "Protect systems through testing, detection, and secure design.",
      whyItFits: ["Interests include pentesting and threat modeling"],
      keySkills: ["Networking", "Threat Modeling", "Security Testing", "OWASP"],
      nextSteps: [levelStep("network fundamentals and secure coding"), "Practice with labs and CTFs"],
      resources: [{ label: "OWASP Top 10", url: "https://owasp.org/www-project-top-ten/" }],
      sampleRoles: ["Security Engineer", "Pentester"],
    })
  }

  // Always prioritize AI if relevant to match the request
  if (scores.ai > 0 || input.preferredField?.toLowerCase().includes("ai")) pushAI()

  for (const g of topGroups) {
    if (g === "ai") continue
    if (g === "data") pushData()
    else if (g === "frontend") pushFrontend()
    else if (g === "backend") pushBackend()
    else if (g === "devops") pushDevOps()
    else if (g === "security") pushSecurity()
  }

  // Fallback if no signals
  if (recs.length === 0) {
    pushAI()
    pushFrontend()
    pushBackend()
  }

  return recs
}
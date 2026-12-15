export type CaseStudy = {
  overview: string
  role: string
  technologies: string[]
  highlights: string[]
  challenge: string
  result: string
}

export type Project = {
  slug: string
  title: string
  category: string
  date_label: string
  tagline: string
  description: string
  technologies: string[]
  graphic_label: string
  live_url: string | null
  repo_url: string | null
  case_study: CaseStudy
}

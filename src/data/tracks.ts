// Career tracks the site leads with. Courses are listed by catalogue slug, in learning order. Every course
// named here exists in the LMS today: add a course only once it is published.
export type Track = { slug: string; name: string; tagline: string; intro: string; skills: string[]; courses: string[]; icon: 'chart' | 'pipeline' | 'cloud' | 'ai' }

export const TRACKS: Track[] = [
  {
    slug: 'data-analyst',
    name: 'Data Analyst',
    tagline: 'From Excel to Power BI',
    intro: 'Work with data in Excel, query it with SQL, then turn it into dashboards people can act on with Power BI and Tableau.',
    skills: ['Excel', 'SQL', 'Power BI', 'Tableau', 'Data storytelling'],
    courses: ['data-analysis-with-ms-excel', 'data-analysis-and-wrangling-with-sql', 'power-bi', 'storytelling-with-advanced-visualization-tableau'],
    icon: 'chart',
  },
  {
    slug: 'data-engineering',
    name: 'Data Engineering',
    tagline: 'Build the pipelines behind the data',
    intro: 'Learn how data platforms fit together, then design, build and manage pipelines in the cloud.',
    skills: ['Data platforms', 'Data pipelines', 'Azure', 'AWS', 'Batch and stream processing'],
    courses: ['skilling-with-data-platforms', 'data-engineering-on-microsoft-azure', 'big-data-using-apache-hadoop-for-beginners', 'aws-data-engineer'],
    icon: 'pipeline',
  },
  {
    slug: 'cloud-fundamentals',
    name: 'Cloud Fundamentals',
    tagline: 'Azure and AWS from the ground up',
    intro: 'Start with the fundamentals of Microsoft Azure and Amazon Web Services, then move on to designing cloud solutions.',
    skills: ['Microsoft Azure', 'AWS', 'Cloud storage', 'Cloud security basics', 'Solution design'],
    courses: ['azure-fundamentals-az-900', 'aws-cloud-practitioner', 'learn-cloud-computing-storages-and-ingestion', 'aws-solutions-architect'],
    icon: 'cloud',
  },
  {
    slug: 'ai-at-work',
    name: 'AI at Work',
    tagline: 'Understand AI and use it with data',
    intro: 'Get a clear introduction to artificial intelligence, then build the Python and data science skills behind it.',
    skills: ['AI concepts', 'Python', 'Data science', 'Analytics'],
    courses: ['introduction-to-artificial-intelligence-ai', 'fundamentals-of-python-for-analytics', 'data-science-program-for-beginners'],
    icon: 'ai',
  },
]

/** First courses for people who are new to tech: short, beginner level, one per direction. */
export const START_HERE: { slug: string; why: string }[] = [
  { slug: 'introduction-to-artificial-intelligence-ai', why: 'A short, self-paced look at what AI is and where it is used.' },
  { slug: 'data-analysis-with-ms-excel', why: 'If you like spreadsheets and spotting patterns, start with data.' },
  { slug: 'azure-fundamentals-az-900', why: 'If you want to know how cloud services work, start here.' },
  { slug: 'fundamentals-of-cyber-security', why: 'If you want to protect people and systems, start here.' },
]

export const trackBySlug = (s: string) => TRACKS.find((t) => t.slug === s)
export const trackOf = (courseSlug: string) => TRACKS.find((t) => t.courses.includes(courseSlug))
// Flagship order: first course of every track, then second of every track, and so on.
export const TRACK_RANK = new Map([0, 1, 2, 3, 4].flatMap((i) => TRACKS.flatMap((t) => t.courses[i] ?? [])).map((s, i) => [s, i]))

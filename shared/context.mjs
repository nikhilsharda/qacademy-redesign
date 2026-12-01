// Inputs the cleanup needs besides the LMS feed: subject taxonomy (Brochure V2), CIRO list, extra subjects.
import brochure from '../src/data/catalog.json' with { type: 'json' }
import ciro from './ciro-levels.json' with { type: 'json' }
import extraSubjects from './subjects-extra.json' with { type: 'json' }

export const CONTEXT = { subjects: brochure, ciro, extraSubjects }
export const LMS_COURSES_URL = 'https://learn.qacademy.tech/wp-json/lmscourses/v2/courses'
export const LMS_BLOG_HOST = 'https://learnqacdstg.wpenginepowered.com'

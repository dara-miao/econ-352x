export type NoteSection = {
  id: string
  heading: string
  markdown: string
}

export type Note = {
  id: string
  title: string
  date: string
  time: string
  filename: string
  priority: 'exam' | 'course' | 'low' | string
  priorityLabel: string
  download: string
  sections: NoteSection[]
}

export type NoteLink = { kind: 'note'; noteId: string; section: string; label: string }
export type SlideLink = { kind: 'slide'; docId: string; page: number | null; label: string }
export type ItemLink = NoteLink | SlideLink

export type RoadItem = {
  id: string
  title: string
  detail: string
  flag?: string
  unsettled?: boolean
  links: ItemLink[]
}

export type Unit = {
  id: string
  title: string
  kicker: string
  onFinal: boolean
  summary: string
  items: RoadItem[]
}

export type SourceRef = { noteId: string; section: string; label: string }

export type Formula = {
  id: string
  name: string
  expression: string
  meaning: string
  sheet: boolean
  unsettled: boolean
  sources: SourceRef[]
  slide?: { docId: string; page: number; label: string }
}

export type UnsettledFormula = {
  id: string
  name: string
  ask: string
  why: string
  sources: SourceRef[]
  slide?: { docId: string; page: number; label: string }
}

export type CourseDoc = {
  id: string
  filename: string
  title: string
  group: string
  kind: string
  onFinal: boolean
  present: boolean
  download: string | null
  pdf: string | null
  pageCount: number
  markdown: string | null
  textPages: { page: number; text: string; ocr: boolean }[]
}

export type MissingNote = { id: string; filename: string; title: string }

export type ExamInfo = {
  course: string
  term: string
  school: string
  professor: string
  when: string
  weight: string
  weightSource: string
  brief: { label: string; detail: string }[]
  article: { status: string; text: string }
}

export type Course = {
  builtAt: string
  uploadsFound: number
  documentsPresent: number
  documentsExpected: number
  notes: Note[]
  missingNotes: MissingNote[]
  documents: CourseDoc[]
  units: Unit[]
  formulas: Formula[]
  unsettledFormulas: UnsettledFormula[]
  exam: ExamInfo
  announcementMarkdown: string | null
  searchIndex: Record<string, unknown>
}

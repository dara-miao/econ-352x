import raw from '../generated/course.json'
import type { Course, CourseDoc, RoadItem } from '../types'

export const course = raw as unknown as Course

export function noteById(id: string) {
  return course.notes.find((note) => note.id === id)
}

export function docById(id: string): CourseDoc | undefined {
  return course.documents.find((doc) => doc.id === id)
}

export function finalItems() {
  return course.units.filter((unit) => unit.onFinal).flatMap((unit) => unit.items)
}

export function flaggedItems() {
  return finalItems().filter((item) => item.flag)
}

export function assetUrl(relative: string) {
  return new URL(relative, window.location.href).href
}

export function formatDate(iso: string) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

export function noteHref(noteId: string, section?: string) {
  return section ? `#/notes/${noteId}/${section}` : `#/notes/${noteId}`
}

export function slideHref(docId: string, page: number | null) {
  return `#${docId}/p${page && page > 0 ? page : 1}`
}

export function itemsCiting(docId: string): RoadItem[] {
  return course.units.flatMap((unit) =>
    unit.items.filter((item) => item.links.some((link) => link.kind === 'slide' && link.docId === docId)),
  )
}

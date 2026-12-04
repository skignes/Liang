import { course } from '../content/course'
import type { Lesson, Unit } from '../types'

export interface FlatLesson {
  unit: Unit
  lesson: Lesson
  unitIndex: number
  lessonIndex: number
  flatIndex: number
}

export function flattenCourse(): FlatLesson[] {
  const out: FlatLesson[] = []
  let flat = 0
  course.units.forEach((unit, unitIndex) => {
    unit.lessons.forEach((lesson, lessonIndex) => {
      out.push({ unit, lesson, unitIndex, lessonIndex, flatIndex: flat++ })
    })
  })
  return out
}

export function findLesson(lessonId: string): FlatLesson | null {
  return flattenCourse().find((f) => f.lesson.id === lessonId) ?? null
}

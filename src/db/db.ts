import Dexie, { type Table } from 'dexie'

export interface ProgressRecord {
  lessonId: string
  completed: boolean
  stars: number
  xp: number
  lastCompletedAt: number
}

export interface SrsCard {
  id: string
  hanzi: string
  pinyin: string
  meaning: string
  ease: number
  interval: number
  reps: number
  lapses: number
  due: number
  introducedAt: number
}

export interface CheckpointRecord {
  unitId: string
  passed: boolean
  passedAt: number
  bestScore: number
}

class AppDB extends Dexie {
  progress!: Table<ProgressRecord, string>
  srs!: Table<SrsCard, string>
  checkpoints!: Table<CheckpointRecord, string>

  constructor() {
    super('liang')
    this.version(2).stores({
      progress: 'lessonId',
      srs: 'id, due',
      checkpoints: 'unitId',
    })
  }
}

export const db = new AppDB()

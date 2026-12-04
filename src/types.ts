// Shared domain types for the learning content and engine.

export type Feedback = 'idle' | 'correct' | 'wrong'

export interface VocabItem {
  id: string
  hanzi: string
  pinyin: string
  meaning: string
  partOfSpeech?: string
}

export type ExerciseType =
  | 'match' // pick the meaning of a hanzi/pinyin
  | 'reverseMatch' // pick the hanzi for a meaning
  | 'listen' // hear a word -> pick the hanzi
  | 'pinyin' // pick the correct pinyin for a hanzi
  | 'tone' // hear a syllable -> pick the tone
  | 'translate' // translate a word/sentence (multiple choice)
  | 'buildSentence' // tap words to assemble a sentence
  | 'fillBlank' // fill the missing character in a sentence
  | 'writing' // trace the character
  | 'speak' // repeat aloud

export interface Exercise {
  id: string
  type: ExerciseType
  /** The instruction/question shown to the learner. */
  prompt: string
  /** The canonical correct answer (hanzi, meaning, or pinyin depending on type). */
  answer: string
  /** For tone exercises: the tone number 1-5 (5 = neutral). */
  tone?: 1 | 2 | 3 | 4 | 5
  /** Multiple-choice options. */
  options?: string[]
  /** For listen/speak: the pinyin text to synthesize. */
  audio?: string
  /** For buildSentence: words to arrange (may include distractors). */
  wordBank?: string[]
  /** For fillBlank: the full sentence with the blank, and the missing char. */
  sentence?: string
  blank?: string
  /** For writing: the character to trace. */
  hanzi?: string
  /** For writing: extra context. */
  pinyin?: string
  meaning?: string
}

export interface Lesson {
  id: string
  title: string
  description?: string
  vocabulary: VocabItem[]
  exercises: Exercise[]
}

export interface Unit {
  id: string
  title: string
  description?: string
  /** Tailwind gradient classes for the unit node, e.g. "from-violet-500 to-blue-500". */
  color: string
  lessons: Lesson[]
}

export interface Course {
  version: number
  language: string
  title: string
  units: Unit[]
}

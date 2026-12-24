export type MediaAttachment = {
  id: string
  kind: 'image' | 'video' | 'audio'
  name: string
  url: string
  source: 'file' | 'url'
}
export type StudyAttempt = {
  id: string
  at: number
  typed: string
  correct: boolean
  mode: 'flashcard' | 'typing'
}
export type Flashcard = {
  id: string
  question: string
  answer: string
  explanation: string
  questionMedia: MediaAttachment[]
  answerMedia: MediaAttachment[]
  createdAt: number
  attempts: number
  errors: number
  lastShownAt: number | null
  nextDueAt: number | null
  interval: number
  status: 'new' | 'learning' | 'known' | 'review'
  history: StudyAttempt[]
}
export type CardSet = {
  id: string
  title: string
  description: string
  createdAt: number
  cards: Flashcard[]
}
export type StudyQueue = {
  setId: string
  mode: 'flashcard' | 'typing'
  queue: string[]
  currentIndex: number
  repeatAfter: Record<string, number>
}
export type UserSettings = { theme: 'light' | 'dark' }
export type AppData = { sets: CardSet[]; settings: UserSettings; queue: StudyQueue | null }

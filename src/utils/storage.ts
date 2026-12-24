import { openDB } from 'idb'
import type { AppData } from '../types'

const DB_NAME = 'ataev-cards-med'
const STORE = 'app'
const KEY = 'main'

const demo: AppData = {
  settings: { theme: 'light' },
  queue: null,
  sets: [{
    id: 'demo-anatomy',
    title: 'Анатомия — демо',
    description: 'Пример набора. Можно редактировать или удалить.',
    createdAt: Date.now(),
    cards: [
      { id: 'd1', question: 'Что такое остеон?', answer: 'Структурно-функциональная единица компактного костного вещества.', explanation: 'Состоит из концентрических костных пластинок вокруг центрального канала.', questionMedia: [], answerMedia: [], createdAt: Date.now(), attempts: 0, errors: 0, lastShownAt: null, nextDueAt: null, interval: 0, status: 'new', history: [] },
      { id: 'd2', question: 'Какие три типа мышечной ткани выделяют?', answer: 'Гладкая, скелетная поперечнополосатая и сердечная поперечнополосатая.', explanation: '', questionMedia: [], answerMedia: [], createdAt: Date.now(), attempts: 0, errors: 0, lastShownAt: null, nextDueAt: null, interval: 0, status: 'new', history: [] },
      { id: 'd3', question: 'Что образует нервный импульс?', answer: 'Распространяющийся потенциал действия.', explanation: '', questionMedia: [], answerMedia: [], createdAt: Date.now(), attempts: 0, errors: 0, lastShownAt: null, nextDueAt: null, interval: 0, status: 'new', history: [] },
      { id: 'd4', question: 'Как называется процесс деления соматической клетки?', answer: 'Митоз', explanation: 'Митоз обеспечивает равномерное распределение хромосом между дочерними клетками.', questionMedia: [], answerMedia: [], createdAt: Date.now(), attempts: 0, errors: 0, lastShownAt: null, nextDueAt: null, interval: 0, status: 'new', history: [] },
      { id: 'd5', question: 'Какой белок переносит кислород в крови?', answer: 'Гемоглобин', explanation: '', questionMedia: [], answerMedia: [], createdAt: Date.now(), attempts: 0, errors: 0, lastShownAt: null, nextDueAt: null, interval: 0, status: 'new', history: [] },
      { id: 'd6', question: 'Что такое синапс?', answer: 'Специализированный контакт между нейронами или нейроном и эффекторной клеткой.', explanation: '', questionMedia: [], answerMedia: [], createdAt: Date.now(), attempts: 0, errors: 0, lastShownAt: null, nextDueAt: null, interval: 0, status: 'new', history: [] }
    ]
  }]
}

export async function loadData(): Promise<AppData> {
  const db = await openDB(DB_NAME, 1, {
    upgrade(database) { database.createObjectStore(STORE) },
  })
  const value = await db.get(STORE, KEY) as AppData | undefined
  if (value) return value
  await db.put(STORE, demo, KEY)
  return demo
}

export async function saveData(data: AppData): Promise<void> {
  const db = await openDB(DB_NAME, 1, {
    upgrade(database) { if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE) },
  })
  await db.put(STORE, data, KEY)
}

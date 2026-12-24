import type { Flashcard } from '../types'

/** After an error, schedule a card after 3 other cards; after 3+ errors, after 5. */
export function scheduleWrongCard(
  queue: string[],
  cardId: string,
  errorsAfterAttempt: number,
): { queue: string[]; repeatAfter: number } {
  const others = queue.filter(id => id !== cardId)
  const repeatAfter = errorsAfterAttempt > 2 ? 5 : 3
  const gap = Math.min(repeatAfter, others.length)
  const insertAt = Math.min(gap, others.length)
  others.splice(insertAt, 0, cardId)
  return { queue: others, repeatAfter: gap }
}

export function scheduleCorrectCard(card: Flashcard): Partial<Flashcard> {
  const interval = card.interval <= 0 ? 1 : Math.min(card.interval * 2, 60)
  const nextDueAt = Date.now() + interval * 24 * 60 * 60 * 1000
  return { interval, nextDueAt, status: 'known' }
}

import { describe, expect, it } from 'vitest'
import { scheduleWrongCard } from './queue'

describe('review queue', () => {
  it('puts a first/second-error card after three other cards', () => {
    const result = scheduleWrongCard(['b','c','d','e'], 'a', 1)
    expect(result.queue).toEqual(['b','c','d','a','e'])
    expect(result.repeatAfter).toBe(3)
  })
  it('puts a card after five others after more than two errors', () => {
    const result = scheduleWrongCard(['b','c','d','e','f','g'], 'a', 3)
    expect(result.queue).toEqual(['b','c','d','e','f','a','g'])
    expect(result.repeatAfter).toBe(5)
  })
  it('uses the maximum available gap for short sets', () => {
    const result = scheduleWrongCard(['b','c'], 'a', 1)
    expect(result.queue).toEqual(['b','c','a'])
    expect(result.repeatAfter).toBe(2)
  })
})
import { describe, expect, it } from 'vitest'
import { checkAnswer, normalizeAnswer } from './answers'

describe('normalizeAnswer and checkAnswer', () => {
  it('ignores case and surrounding/repeated spaces', () => {
    expect(checkAnswer('  КЛЕТКА   человека ', 'клетка человека')).toBe(true)
  })
  it('ignores punctuation', () => {
    expect(checkAnswer('Митоз, или непрямое деление.', 'Митоз или непрямое деление')).toBe(true)
  })
  it('normalizes hyphen variants', () => {
    expect(checkAnswer('кислотно-щелочной баланс', 'кислотно щелочной баланс')).toBe(true)
  })
  it('does not ignore changed letters, digits or words', () => {
    expect(checkAnswer('клетка', 'клетки')).toBe(false)
    expect(checkAnswer('2 фазы', '3 фазы')).toBe(false)
    expect(checkAnswer('непрямое деление', 'прямое деление')).toBe(false)
  })
  it('normalizes punctuation and whitespace', () => {
    expect(normalizeAnswer(' Митоз;  или: деление! ')).toBe('митоз или деление')
  })
})
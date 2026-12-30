import { describe, expect, it } from 'vitest'
import { cleanName, contrast, DEFAULT_NAME, faces, fitLines, initialOf, readableOn, INK, PAPER, studioColours, textWidth } from './name-studio'

describe('cleanName', () => {
  it('tidies what people type and paste', () => {
    expect(cleanName('  Bakkerij \n\t Zoet ')).toBe('Bakkerij Zoet')
    expect(cleanName('a\u202eb\u0000\ud83d')).toBe('ab')
    expect(cleanName(' \u200b ')).toBe(DEFAULT_NAME)
    expect(cleanName('👩‍👩‍👧‍👦'.repeat(40))).toBe('👩‍👩‍👧‍👦'.repeat(28))
  })
})

describe('initialOf', () => {
  it('takes the first real letter, in capitals', () => {
    expect(['adidas', '🍕 pizza', '@home', 'élan', 'e\u0301lan', '7up', '🍕', '&'].map(initialOf)).toEqual(['A', 'P', 'H', 'É', 'E\u0301', '7', '🍕', '&'])
  })
})

describe('readableOn', () => {
  it('measures contrast the WCAG way', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21)
    expect(contrast('#ffffff', '#777777')).toBeCloseTo(4.48, 2)
    expect(readableOn('#ffffff')).toBe(INK)
    expect(readableOn('#000000')).toBe(PAPER)
  })

  it('stays readable: 4.5 on our own colours, never under 4 on any other', () => {
    for (const { value } of studioColours) expect(contrast(value, readableOn(value))).toBeGreaterThanOrEqual(4.5)
    for (let i = 0; i < 4096; i++) {
      const colour = `#${[i >> 8, (i >> 4) & 15, i & 15].map((n) => n.toString(16).repeat(2)).join('')}`
      expect(contrast(colour, readableOn(colour))).toBeGreaterThanOrEqual(4)
    }
  })
})

describe('fitLines', () => {
  const room = { width: 88, height: 90, maxSize: 90, maxLines: 3 }

  it('keeps every name inside its room without losing a letter', () => {
    const names = [DEFAULT_NAME, 'A', 'WWWWWWWWWWWWWWWWWWWWWWWWWWWW', 'a b c d e f g h i j k l m n', 'Het Pannekoek & Poffertjes', 'Éclair Ünïcødé', '🍕🍕🍕🍕🍕🍕', 'Щука и Ёж', '寿司']
    for (const face of Object.keys(faces) as (keyof typeof faces)[])
      for (const even of [true, false])
        for (const name of names) {
          const lines = fitLines(name, face, { ...room, even })
          expect(lines.map((line) => line.text).join(' ')).toBe(name)
          expect(lines.reduce((sum, line) => sum + line.size * faces[face].leading, 0)).toBeLessThanOrEqual(room.height)
          for (const line of lines) expect(line.size * textWidth(line.text, face)).toBeLessThanOrEqual(room.width)
        }
  })

  it('stacks words, and shares one size when asked', () => {
    expect(fitLines(DEFAULT_NAME, 'poster', room).map((line) => line.text)).toEqual(['Your', 'business'])
    expect(new Set(fitLines(DEFAULT_NAME, 'text', { ...room, even: true }).map((line) => line.size)).size).toBe(1)
  })
})

import { expect, test } from 'vitest'
import { projects } from '@/content/projects'
import { canvasColumns, canvasPieces } from './canvasLayout'

test('deals every graphic design piece out once, into columns of similar height', () => {
  const pieces = canvasPieces(projects)
  expect(pieces.length).toBeGreaterThan(0)
  expect(new Set(pieces.map((p) => p.image.src)).size).toBe(pieces.length)
  // Graphic design only: website projects bring no pieces.
  expect(pieces.every((p) => p.project.discipline !== 'web')).toBe(true)

  const ratios = pieces.map((p) => p.image.height / p.image.width)
  const columns = canvasColumns(pieces, ratios, 8)
  expect(columns.flat()).toHaveLength(pieces.length)
  expect(new Set(columns.flat()).size).toBe(pieces.length)
  const heights = columns.map((column) => column.reduce((sum, p) => sum + p.image.height / p.image.width, 0))
  expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(Math.max(...ratios) + 0.08)
})

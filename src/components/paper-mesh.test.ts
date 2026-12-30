import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { PHOTO, foldBetween } from './paper-mesh'

/** Every row of paper photos on the site, read from the code that shows it. */
const rows = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.tsx')).flatMap((file) =>
  [...readFileSync(`src/${file}`, 'utf8').matchAll(/frames ?= ?\{?\[('[^\]]+')\]/g)].map(([, list]) => [...list.matchAll(/'([^']+)'/g)].map(([, name]) => name)),
)

describe('paper folds', () => {
  it('finds the rows on the pages', () => expect(rows.length).toBeGreaterThanOrEqual(10))

  it('has every photo, and a fold map for every step', () => {
    for (const row of rows) {
      for (const name of row) expect(existsSync(`public/paper/${name}.webp`), name).toBe(true)
      row.slice(1).forEach((name, i) => expect(foldBetween(row[i], name), `${row[i]} to ${name}`).toBeDefined())
    }
  })

  it('keeps every point inside the photo and plays a fold backwards', () => {
    for (const row of rows) row.slice(1).forEach((name, i) => {
      const there = foldBetween(row[i], name)!
      for (const { points } of there) for (const [ax, ay, bx, by] of points) {
        for (const x of [ax, bx]) expect(x >= 0 && x <= PHOTO.width).toBe(true)
        for (const y of [ay, by]) expect(y >= 0 && y <= PHOTO.height).toBe(true)
      }
      const [ax, ay, bx, by] = there[0].points[0]
      expect(foldBetween(name, row[i])![0].points[0]).toEqual([bx, by, ax, ay])
    })
  })
})

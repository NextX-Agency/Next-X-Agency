import { describe, expect, it } from 'vitest'
import { examples } from './examples'
import { findService } from './services'

describe('concept demos', () => {
  it.each(examples)('$slug only points at items its package really includes', (example) => {
    const service = findService(example.serviceId)
    expect(service).toBeTruthy()
    for (const item of Object.keys(example.seen ?? {})) expect(service!.includes).toContain(item)
  })
})

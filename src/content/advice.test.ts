import { describe, expect, it } from 'vitest'
import { advice } from './advice'
import { specialties } from './disciplines'
import { allServices, serviceCategories } from './services'

describe('ask the paper', () => {
  it.each(advice)('"$problem" leads to a service and a section that exist', ({ service, section }) => {
    expect(allServices.map((item) => item.id)).toContain(service)
    expect([...specialties, ...serviceCategories].map((item) => item.id as string)).toContain(section)
  })
})

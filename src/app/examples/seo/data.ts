export const weeks = ['7 Apr', '14 Apr', '21 Apr', '28 Apr', '5 May', '12 May', '19 May', '26 May', '2 Jun', '9 Jun', '16 Jun', '23 Jun']
export const last = weeks.length - 1

export type Search = { word: string; page: string; title: string; photo: string; searches: number; rank: number[] }
export const searches: Search[] = [
  { word: 'roti paramaribo', page: 'menu', title: 'Roti, saoto and pom in Paramaribo', photo: 'warung-roti-table', searches: 1900, rank: [18, 17, 17, 14, 12, 11, 9, 9, 7, 6, 5, 4] },
  { word: 'warung paramaribo', page: '', title: 'Warung Indah, the kitchen in Blauwgrond', photo: 'warung-nasi', searches: 1300, rank: [9, 9, 8, 8, 6, 5, 5, 4, 3, 3, 2, 2] },
  { word: 'saoto soep bestellen', page: 'menu', title: 'Order saoto, ready in 25 minutes', photo: 'warung-saoto', searches: 720, rank: [24, 24, 22, 19, 19, 16, 13, 12, 12, 10, 9, 8] },
  { word: 'restaurant blauwgrond', page: '', title: 'Warung Indah, the kitchen in Blauwgrond', photo: 'warung-nasi', searches: 880, rank: [11, 10, 10, 12, 13, 12, 12, 13, 14, 13, 14, 14] },
  { word: 'eten afhalen blauwgrond', page: 'order', title: 'Order ahead and pick up in Blauwgrond', photo: 'warung-dawet', searches: 480, rank: [31, 30, 28, 28, 25, 22, 22, 20, 18, 17, 17, 16] },
  { word: 'pom catering', page: 'catering', title: 'Pom for ten to a hundred guests', photo: 'warung-pom', searches: 390, rank: [40, 38, 38, 35, 33, 33, 29, 27, 24, 23, 21, 19] },
]

/** The place on the way from one week to the next. */
export function rankAt(search: Search, at: number) {
  const from = Math.min(last - 1, Math.floor(at))
  return search.rank[from] + (search.rank[from + 1] - search.rank[from]) * (at - from)
}

/** Of every hundred people who search, how many click the result in this place. Sample figures. */
const clicks = [28, 15, 11, 8, 6.5, 5, 4, 3.4, 2.9, 2.5]

/** Visitors a week from one search, given its place in Google. */
export function visitors(search: Search, week: number) {
  const place = search.rank[week]
  const share = clicks[place - 1] ?? (place <= 20 ? 0.6 : 0.1)
  return Math.round((search.searches / 4.33) * (share / 100))
}
export const allVisitors = (week: number) => searches.reduce((sum, search) => sum + visitors(search, week), 0)
export const onFirstPage = (week: number) => searches.filter((search) => search.rank[week] <= 10).length

export function meaning(place: number) {
  if (place <= 3) return 'Top three. Most people choose from these.'
  if (place <= 10) return 'First page. People see you and start to click.'
  if (place <= 20) return 'Page two. Hardly anybody looks there.'
  return `Page ${Math.ceil(place / 10)}. Nobody gets this far.`
}

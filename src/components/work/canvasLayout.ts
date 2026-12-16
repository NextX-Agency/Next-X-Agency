import type { Project, ProjectImage } from '@/content/projects'

export type CanvasPiece = { project: Project; image: ProjectImage }

/** Every graphic design piece (posts, flyers, tickets; no website screenshots), dealt out one project at a time so no brand clumps together. */
export function canvasPieces(projects: readonly Project[]): CanvasPiece[] {
  const perProject = projects.map((project) => {
    const seen = new Set<string>()
    return [...(project.fan ?? []), ...(project.sets ?? []).flatMap((set) => set.images)]
      .filter((image) => !seen.has(image.src) && seen.add(image.src))
      .map((image) => ({ project, image }))
  })
  const longest = Math.max(0, ...perProject.map((pieces) => pieces.length))
  return Array.from({ length: longest }, (_, i) => perProject.flatMap((pieces) => pieces[i] ?? [])).flat()
}

/** Deals items into `cols` columns, each next item to the shortest column so far. `ratios` are height / width. */
export function canvasColumns<T>(items: readonly T[], ratios: readonly number[], cols: number): T[][] {
  const columns = Array.from({ length: cols }, () => ({ height: 0, items: [] as T[] }))
  items.forEach((item, i) => {
    const shortest = columns.reduce((a, b) => (b.height < a.height ? b : a))
    shortest.items.push(item)
    shortest.height += ratios[i] + 0.08 // roughly one gap, in column widths
  })
  return columns.map((column) => column.items)
}

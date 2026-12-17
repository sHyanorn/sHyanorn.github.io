import { getCollection, getEntry, type CollectionEntry } from 'astro:content'

/** Articles that are not drafts, newest first; articles of one day go by title. */
export async function publishedArticles(): Promise<
  CollectionEntry<'articles'>[]
> {
  const articles = await getCollection('articles', (a) => !a.data.draft)
  return articles.toSorted(
    (a, b) =>
      b.data.date.valueOf() - a.data.date.valueOf() ||
      a.data.title.localeCompare(b.data.title),
  )
}

/**
 * The project's report, when it names this article. A paper's article carries
 * the paper's title, so its report has none and the label links the PDF; a
 * note's report shows its own title under the label.
 */
export function reportOf(
  project: CollectionEntry<'projects'>,
  article: CollectionEntry<'articles'>,
): { url: string; title?: string } | undefined {
  const report = reportsOf(project).find((r) => r.article === article.id)
  if (!report) return undefined
  const paper = article.data.kind === 'paper'
  if (paper === (report.title !== undefined))
    throw new Error(
      `The report of ${project.id} ${paper ? 'has a title, but' : 'has no title, and'} ${article.id} is a ${article.data.kind}`,
    )
  return report
}

/** The project's reports, one or a list in its content file, in file order. */
export function reportsOf(project: CollectionEntry<'projects'>) {
  return [project.data.report ?? []].flat()
}

/** The project an article names; the schema has already checked it exists. */
export async function projectOf(
  article: CollectionEntry<'articles'>,
): Promise<CollectionEntry<'projects'>> {
  const project = await getEntry('projects', article.data.project)
  if (!project)
    throw new Error(`${article.id} names no project ${article.data.project}`)
  return project
}

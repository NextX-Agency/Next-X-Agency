import { Article, articleMetadata } from '@/components/Article'
import { getPosts } from '@/lib/blog'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getPosts()).filter((post) => post.language === 'nl').map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props) {
  return articleMetadata((await params).slug, 'nl')
}

export default async function DutchPostPage({ params }: Props) {
  return <Article slug={(await params).slug} language="nl" />
}

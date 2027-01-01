import { Article, articleMetadata } from '@/components/Article'
import { getPosts } from '@/lib/blog'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getPosts()).filter((post) => post.language === 'en').map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props) {
  return articleMetadata((await params).slug, 'en')
}

export default async function PostPage({ params }: Props) {
  return <Article slug={(await params).slug} language="en" />
}

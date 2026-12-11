export function JsonLd({ data }: { data: object }) {
  // "<" is escaped so a stray "</script>" in content cannot end the block early.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}

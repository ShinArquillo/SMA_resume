import type { Metadata } from 'next'
import ResumeSheet from '@/components/ResumeSheet'
import { versions } from '@/lib/resume'

type Props = { params: { version: string } }

const find = (slug: string) => versions.find((v) => v.slug === slug)!

export const dynamicParams = false

export function generateStaticParams() {
  return versions.filter((v) => v.slug).map((v) => ({ version: v.slug }))
}

export function generateMetadata({ params }: Props): Metadata {
  const { title } = find(params.version)
  return {
    title: `${title} Resume`,
    description: `${title} resume of Sheena Mae Arquillo.`,
    // The general resume is the one search engines should show
    alternates: { canonical: '/resume' },
  }
}

export default function ResumeVersionPage({ params }: Props) {
  return <ResumeSheet version={find(params.version)} />
}

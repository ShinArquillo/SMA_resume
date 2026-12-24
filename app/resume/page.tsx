import type { Metadata } from 'next'
import ResumeSheet from '@/components/ResumeSheet'
import { versions } from '@/lib/resume'

export const metadata: Metadata = {
  title: 'Resume',
  description:
    'Resume of Sheena Mae Arquillo, full-stack developer and data analyst: web applications, ecommerce, internal business systems, dashboards, Google Ads, and applied AI.',
  alternates: { canonical: '/resume' },
}

export default function ResumePage() {
  return <ResumeSheet version={versions[0]} />
}

import type { ReactNode } from 'react'
import ResumeToolbar from '@/components/ResumeToolbar'

/** Shared by all versions, so the tabs stay put while the sheet changes. */
export default function ResumeLayout({ children }: { children: ReactNode }) {
  return (
    <div className="resume-page">
      <ResumeToolbar />
      {children}
    </div>
  )
}

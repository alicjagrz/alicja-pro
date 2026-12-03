import { pageMetadata } from '@/lib/page-metadata'
import { profiles } from '@/lib/site'
import { profileStructuredData } from '@/lib/structured-data'
import { JsonLd } from '@/components/json-ld'

export const metadata = pageMetadata(
  profiles.qa.title,
  profiles.qa.description,
  profiles.qa.path,
)

export default function QALayout({ children }: { children: React.ReactNode }) {
  return <><JsonLd data={profileStructuredData('qa')} />{children}</>
}

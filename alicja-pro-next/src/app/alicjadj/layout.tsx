import { pageMetadata } from '@/lib/page-metadata'
import { profiles } from '@/lib/site'
import { profileStructuredData } from '@/lib/structured-data'
import { JsonLd } from '@/components/json-ld'

export const metadata = pageMetadata(
  profiles.dj.title,
  profiles.dj.description,
  profiles.dj.path,
)

export default function DJLayout({ children }: { children: React.ReactNode }) {
  return <><JsonLd data={profileStructuredData('dj')} />{children}</>
}

import { contact } from '@/lib/contact'

const themes = {
  pink: 'border-[#ff008844] text-[#f08abf] hover:border-[#ff0088] hover:bg-[#ff008812]',
  cyan: 'border-[#00ddff44] text-[#7ccbdc] hover:border-[#00ddff] hover:bg-[#00ddff12]',
}

export function ContactLinks({ title = 'CONTACT', tone = 'pink', variant = 'general' }: {
  title?: string
  tone?: keyof typeof themes
  variant?: 'general' | 'qa'
}) {
  const links = variant === 'qa' ? [
    { href: contact.linkedin, label: 'LINKEDIN', value: 'alicja-grz', external: true },
    { href: contact.github, label: 'GITHUB', value: 'alicjagrz', external: true },
  ] : [
    { href: contact.instagram, label: 'INSTAGRAM', value: contact.instagramHandle, external: true },
    { href: `mailto:${contact.email}`, label: 'EMAIL', value: contact.email, external: false },
  ]

  return (
    <section aria-label={title} className="w-full max-w-xl space-y-3">
      <h2 className="text-center text-[9px] leading-5 tracking-widest text-white">{title}</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {links.map(({ href, label, value, external }) => (
          <a
            key={href}
            href={href}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            className={`flex min-h-14 flex-col justify-center gap-2 border px-4 py-3 text-center transition-colors ${themes[tone]}`}
          >
            <span className="text-[8px]">{label}{external ? ' ↗' : ''}</span>
            <span className="text-[9px] leading-5 text-white">{value}</span>
          </a>
        ))}
      </div>
    </section>
  )
}

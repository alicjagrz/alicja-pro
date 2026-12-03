const stack = [
  { label: 'AUTOMATION', tools: ['Playwright', 'TypeScript', 'JavaScript'] },
  { label: 'API TESTING', tools: ['Postman'] },
  { label: 'TEST DATA', tools: ['SQL', 'Test fixtures'] },
  { label: 'CI/CD', tools: ['GitHub Actions', 'Docker'] },
  { label: 'MOBILE', tools: ['iOS', 'Swift', 'Xcode'] },
  { label: 'TOOLS', tools: ['Git', 'Jira'] },
]

export function QAStack() {
  return (
    <section aria-labelledby="qa-stack-title" lang="en" className="w-full max-w-[660px] py-3">
      <div className="mb-4 flex items-center gap-3">
        <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 bg-[#00ff66] shadow-[0_0_8px_#00ff6644]" />
        <h2 id="qa-stack-title" className="text-[9px] leading-5 tracking-widest text-white">
          TECH STACK
        </h2>
        <span aria-hidden="true" className="h-px flex-1 bg-[#00ddff22]" />
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {stack.map(({ label, tools }, index) => (
          <div key={label} className="relative min-w-0 border border-[#00ddff2b] bg-[#071521] p-3 sm:p-4">
            <span aria-hidden="true" className="absolute -left-px -top-px h-2 w-2 border-l border-t border-[#00ddff99]" />
            <dt className="mb-3 flex items-center justify-between gap-1 text-[7px] leading-4 text-[#00ddff]">
              {label}
              <span aria-hidden="true" className="font-mono text-[10px] text-[#527786]">
                {String(index + 1).padStart(2, '0')}
              </span>
            </dt>
            <dd>
              <ul className="space-y-1 font-mono text-[13px] font-medium leading-5 text-[#e0f0f5] sm:text-sm">
                {tools.map(tool => <li key={tool}>{tool}</li>)}
              </ul>
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 border-t border-[#00ddff22] pt-4 font-mono text-xs leading-5 text-[#a3bbc7]">
        <p><span className="mr-2 text-[#00ddff]">↳</span>E2E automation</p>
        <p><span className="mr-2 text-[#00ddff]">↳</span>Page Object Model</p>
      </div>
    </section>
  )
}

type SectionHeadingProps = {
  index: string
  title: string
  lead?: string
}

export const SectionHeading = ({ index, title, lead }: SectionHeadingProps) => {
  return (
    <div className="mb-4">
      <p className="section-index">{index}</p>
      <h2 className="text-[14.5px] font-medium tracking-[-0.015em]">{title}</h2>
      {lead ? <p className="mt-1 text-[13.5px] text-[var(--muted)]">{lead}</p> : null}
    </div>
  )
}

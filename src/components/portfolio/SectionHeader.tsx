export const SectionHeader = ({ title, lead }: { title: string; lead?: string }) => (
  <div>
    <h2 className="t-5 font-extrabold leading-[1.02]">{title}</h2>
    {lead && <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-muted-foreground sm:text-lg">{lead}</p>}
  </div>
);

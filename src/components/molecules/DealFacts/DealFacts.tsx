/** A deal's dates and value on one quiet line. */
export default function DealFacts({ facts }: { facts: { label: string; value: string }[] }) {
  return (
    <dl className="flex flex-wrap gap-x-6 gap-y-4 sm:gap-x-10">
      {facts.map((fact) => (
        <div key={fact.label}>
          <dt className="text-xs text-neutral-500">{fact.label}</dt>
          <dd className="mt-0.5 text-[14px] font-medium tabular-nums text-neutral-950">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}

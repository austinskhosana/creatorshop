interface QuotedNoteProps {
  /** Who wrote it, e.g. "Note from Canva" or "Your note". */
  label: string;
  note: string;
}

/** The note a brand left when sending a draft or post back, the same for whoever is reading it. */
export default function QuotedNote({ label, note }: QuotedNoteProps) {
  return (
    <figure className="mt-4 rounded-xl bg-neutral-100 px-4 py-3.5">
      <figcaption className="text-xs font-medium text-neutral-500">{label}</figcaption>
      <blockquote className="mt-1 text-[14px] leading-6 break-words whitespace-pre-line text-neutral-900">{note}</blockquote>
    </figure>
  );
}

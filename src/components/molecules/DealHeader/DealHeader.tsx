import { ChatBubbleLeftEllipsisIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import type { ReactNode } from "react";

interface DealHeaderProps {
  /** A logo or avatar, about 48px. */
  image: ReactNode;
  title: string;
  /** The deal in a few words, e.g. "TikTok video for 3 months access". */
  subtitle: string;
  /** Where the name leads: the product, or the creator's profile. */
  href: string;
  messageHref: string;
  /** Who the message button writes to. */
  messageName: string;
}

/** Who and what a deal is about, with a way to message them. The same on both sides of a deal. */
export default function DealHeader({ image, title, subtitle, href, messageHref, messageName }: DealHeaderProps) {
  return (
    <div className="flex max-w-xl items-center justify-between gap-4">
      <Link href={href} className="group flex min-w-0 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2">
        <span className="shrink-0">{image}</span>
        <span className="min-w-0">
          <h1 className="truncate text-xl leading-7 font-semibold tracking-[-0.025em] text-neutral-950 group-hover:underline group-hover:decoration-neutral-300 group-hover:underline-offset-4">{title}</h1>
          <span className="block truncate text-[13px] text-neutral-500">{subtitle}</span>
        </span>
      </Link>
      <Link
        href={messageHref}
        aria-label={`Message ${messageName}`}
        title={`Message ${messageName}`}
        className="grid size-10 shrink-0 place-items-center rounded-lg border border-neutral-200 bg-white text-neutral-600 transition-[background-color,border-color,color] duration-150 hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
      >
        <ChatBubbleLeftEllipsisIcon aria-hidden="true" className="size-5" />
      </Link>
    </div>
  );
}

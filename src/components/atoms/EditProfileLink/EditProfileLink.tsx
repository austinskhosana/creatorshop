import { PencilSquareIcon } from "@heroicons/react/24/solid";
import Link from "next/link";

/** Takes a creator to their profile settings, from wherever their profile card is shown. */
export default function EditProfileLink() {
  return (
    <Link
      href="/settings"
      className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 text-sm font-medium text-neutral-900 transition-[background-color,border-color,transform] duration-150 hover:border-neutral-300 hover:bg-neutral-50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
    >
      <PencilSquareIcon aria-hidden="true" className="size-4" />
      Edit profile
    </Link>
  );
}

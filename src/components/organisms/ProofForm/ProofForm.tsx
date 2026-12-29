"use client";

import { XMarkIcon } from "@heroicons/react/24/outline";
import { CheckCircleIcon } from "@heroicons/react/24/solid";
import { useRef, useState } from "react";
import Button from "@/components/atoms/Button/Button";
import { darkGradientButtonStyle } from "@/components/atoms/Button/darkGradientStyle";
import PlatformIcon from "@/components/atoms/PlatformIcon/PlatformIcon";
import { UploadZone } from "@/components/molecules/UploadZone";
import type { Shop } from "@/lib/data/schema";
import { keepFiles } from "@/lib/draft-files";
import { PROOF_LINK_EXAMPLES } from "@/lib/proof-links";
import type { ProofOfPost } from "@/lib/store/creator-store";
import { toDraftMedia } from "@/lib/working-draft";
import { cn } from "@/lib/utils";
import { useProof } from "./useProof";

interface ProofFormProps {
  shop: Shop;
  /** The live post's link, or a screenshot for a Story. */
  onSubmit: (proof: ProofOfPost) => void;
}

/**
 * Where a creator shows they've posted, once their draft is approved: the link to the live post,
 * or a screenshot for an Instagram Story, which has no link.
 */
export default function ProofForm({ shop, onSubmit }: ProofFormProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const proof = useProof(shop);
  const [attempted, setAttempted] = useState(false);
  const isLink = proof.kind === "link";
  const problem = proof.linkProblem ?? (attempted ? proof.problem : null);
  const valid = isLink && proof.link.trim() !== "" && proof.linkProblem === null;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (proof.problem !== null) {
      setAttempted(true);
      inputRef.current?.focus();
      return;
    }
    if (proof.screenshot && !isLink) {
      onSubmit({ proofScreenshot: keepFiles([proof.screenshot])[0] });
      return;
    }
    const link = proof.link.trim();
    onSubmit({ proofUrl: /^https?:\/\//i.test(link) ? link : `https://${link}` });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {isLink ? (
        <label className="block">
          <span className="text-sm font-semibold text-neutral-950">Link to your {proof.platform} post</span>
          <span className="relative mt-2 block">
            <span className="pointer-events-none absolute top-1/2 left-3.5 grid size-5 -translate-y-1/2 place-items-center text-neutral-400">
              <PlatformIcon platform={proof.platform} className="size-4" />
            </span>
            <input
              ref={inputRef}
              type="url"
              value={proof.link}
              onChange={(event) => proof.setLink(event.target.value)}
              placeholder={PROOF_LINK_EXAMPLES[proof.platform] ?? "https://"}
              inputMode="url"
              autoComplete="off"
              aria-invalid={problem !== null}
              aria-describedby={problem || proof.note ? "proof-message" : undefined}
              className={cn(
                "w-full rounded-xl border border-neutral-200 bg-white py-3 pr-3.5 pl-10 text-base text-neutral-900 outline-none transition-colors duration-150 placeholder:text-neutral-400 focus:border-neutral-900 sm:text-sm",
                valid && "pr-10",
                problem && "border-red-400 focus:border-red-500",
              )}
            />
            {valid ? <CheckCircleIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-neutral-900" /> : null}
          </span>
        </label>
      ) : (
        <>
          <p className="text-sm font-semibold text-neutral-950">Screenshot of your story</p>
          <p className="mt-1 text-[13px] leading-5 text-neutral-500">Stories disappear after 24 hours and don&apos;t have a link.</p>
          {proof.screenshot ? (
            <div className="relative mt-2 aspect-[9/16] w-24 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100">
              {/* A local object URL, which next/image can't optimise. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={proof.screenshot.url} alt="Your story screenshot" className="absolute inset-0 size-full object-cover" />
              <button
                type="button"
                onClick={() => proof.setScreenshot(null)}
                aria-label="Remove screenshot"
                className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-white/90 text-neutral-700 shadow-sm ring-1 ring-black/10 transition-colors duration-150 after:absolute after:-inset-1.5 after:content-[''] hover:bg-white hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
              >
                <XMarkIcon aria-hidden="true" className="size-3.5" strokeWidth={2} />
              </button>
            </div>
          ) : (
            <UploadZone label="Add a screenshot" accept="image/*" onFiles={([file]) => proof.setScreenshot(toDraftMedia(file))} invalid={problem !== null} describedBy={problem ? "proof-message" : undefined} className="mt-2 min-h-32 w-full" />
          )}
        </>
      )}
      {problem || proof.note ? (
        <p id="proof-message" className={cn("mt-2 text-[13px] leading-5", problem ? "text-red-600" : "text-neutral-500")}>
          {problem ?? proof.note}
        </p>
      ) : null}
      <Button type="submit" variant="dark" size="lg" fullWidth className="mt-5" style={{ ...darkGradientButtonStyle, padding: "14px 20px" }}>
        {isLink ? "Send post link" : "Send screenshot"}
      </Button>
    </form>
  );
}

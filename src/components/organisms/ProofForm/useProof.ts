"use client";

import { useState } from "react";
import { resolveContentType } from "@/lib/content-types";
import type { Shop } from "@/lib/data/schema";
import { checkProofLink } from "@/lib/proof-links";
import type { SocialPlatform } from "@/lib/socials";
import { useProfile } from "@/lib/store/creator-store";
import type { DraftMedia } from "@/lib/working-draft";

export interface ProofController {
  /** Stories have no permanent link, so they take a screenshot instead. */
  kind: "link" | "screenshot";
  platform: string;
  handle: string;
  link: string;
  setLink: (link: string) => void;
  screenshot: DraftMedia | null;
  setScreenshot: (screenshot: DraftMedia | null) => void;
  /** Why the proof can't be submitted yet, or null. */
  problem: string | null;
  /** Shown under the field as soon as something is typed. */
  linkProblem: string | null;
  note: string | null;
}

/** The proof of payment a creator submits: the link to their live post, or a screenshot for a Story. */
export function useProof(shop: Shop): ProofController {
  const contentType = resolveContentType(shop.tier);
  const platform = contentType.platform;
  const kind = contentType.id === "ig-story" ? "screenshot" : "link";
  const profile = useProfile();
  const platformHandle = profile.socials[platform as SocialPlatform];
  const handle = `@${platformHandle || profile.username}`;
  const [link, setLink] = useState("");
  const [screenshot, setScreenshot] = useState<DraftMedia | null>(null);

  const check = checkProofLink(platform, link, handle);
  const problem = kind === "screenshot" ? (screenshot ? null : "Upload a screenshot of your story.") : check.problem;

  return {
    kind,
    platform,
    handle,
    link,
    setLink,
    screenshot,
    setScreenshot,
    problem,
    linkProblem: link.trim() !== "" ? check.problem : null,
    note: check.problem === null ? check.note : null,
  };
}

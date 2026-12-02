"use client";

import { createContext, useContext, useMemo, useState, type ComponentProps, type ReactNode } from "react";
import { BuildingStorefrontIcon, SparklesIcon } from "@heroicons/react/24/outline";
import { useRouter } from "next/navigation";
import { Button } from "@/components/atoms/Button";
import { ModalPanel } from "@/components/molecules/ModalPanel";
import { WaitlistForm } from "@/components/organisms/WaitlistForm";
import type { WaitlistAudience } from "@/lib/waitlist";

type WaitlistModalContextValue = {
  audience: WaitlistAudience;
  openWaitlist: () => void;
};

const WaitlistModalContext = createContext<WaitlistModalContextValue | null>(null);

const modalCopy = {
  brand: {
    title: "Join the brand waitlist",
    description: "Be one of the first software teams to trade product access for creator distribution.",
  },
  creator: {
    title: "Join the creator waitlist",
    description: "Be one of the first creators to trade posts for the software you use.",
  },
} satisfies Record<WaitlistAudience, { title: string; description: string }>;

export function useWaitlistModal() {
  const context = useContext(WaitlistModalContext);

  if (!context) {
    throw new Error("useWaitlistModal must be used inside WaitlistModalProvider.");
  }

  return context;
}

export function useOptionalWaitlistModal() {
  return useContext(WaitlistModalContext);
}

/** Opens the page-level modal, with a route fallback for isolated component previews. */
export function useWaitlistAction(fallbackHref = "/waitlist") {
  const context = useOptionalWaitlistModal();
  const router = useRouter();

  return context?.openWaitlist ?? (() => router.push(fallbackHref));
}

/** Keeps a server-rendered section static while making only its waitlist button interactive. */
export function WaitlistButton({ children, fallbackHref, ...props }: ComponentProps<typeof Button> & { fallbackHref?: string }) {
  const openWaitlist = useWaitlistAction(fallbackHref);

  return (
    <Button {...props} onClick={openWaitlist}>
      {children}
    </Button>
  );
}

export default function WaitlistModalProvider({ audience, children }: { audience: WaitlistAudience; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const context = useMemo(
    () => ({ audience, openWaitlist: () => setOpen(true) }),
    [audience],
  );
  const copy = modalCopy[audience];

  return (
    <WaitlistModalContext.Provider value={context}>
      {children}
      <ModalPanel
        open={open}
        onOpenChange={setOpen}
        title={copy.title}
        description={copy.description}
        icon={
          audience === "brand" ? (
            <BuildingStorefrontIcon className="size-5" strokeWidth={1.75} />
          ) : (
            <SparklesIcon className="size-5" strokeWidth={1.75} />
          )
        }
      >
        <div className="mt-6">
          <WaitlistForm audience={audience} compact showIntro={false} />
        </div>
      </ModalPanel>
    </WaitlistModalContext.Provider>
  );
}

"use client";

import { Button } from "@/components/atoms/Button";
import { Fire } from "@/components/atoms/Fire";
import { Logo3D } from "@/components/atoms/Logo3D";
import { useWaitlistAction } from "@/components/organisms/WaitlistModal";

export default function NextSection() {
  const openWaitlist = useWaitlistAction();

  return (
    <section className="sticky top-0 z-10 flex h-screen flex-col items-center justify-center overflow-hidden bg-[#a2ff38] px-6 pb-12 text-center sm:pb-28">
      <Fire
        background="#a2ff38"
        rows={90}
        widthPercent={100}
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-full w-full"
      />
      <div className="pointer-events-auto mb-6 sm:mb-10">
        <Logo3D className="h-24 w-24 sm:h-36 sm:w-36 lg:h-44 lg:w-44" spinSpeed={0.9} />
      </div>
      <h2 className="pointer-events-none font-pixel max-w-4xl text-2xl leading-tight text-black sm:text-4xl lg:text-5xl">
        Ditch the subscription. You&apos;re too hot
        <br />
        online to pay for software.
      </h2>
      <p className="pointer-events-none mt-4 max-w-xl font-mono text-sm text-black/70 sm:mt-6 sm:max-w-2xl sm:text-base">
        Apply to software subscription listings and if brands approve, you can pay
        using content you create for the brand. No cash required.
      </p>
      <Button
        variant="dark"
        size="lg"
        pill
        className="pointer-events-auto mt-6 min-w-[160px] sm:mt-8"
        onClick={openWaitlist}
        style={{ boxShadow: "none", color: "#A3FF38" }}
      >
        Join waitlist
      </Button>
    </section>
  );
}

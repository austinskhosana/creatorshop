"use client";

import { ArrowUpTrayIcon } from "@heroicons/react/24/outline";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface UploadZoneProps {
  label: string;
  hint?: string;
  /** An input `accept` list, e.g. "image/*,video/*". Dropped files are checked against it too. */
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  invalid?: boolean;
  /** The id of a message that explains what's wrong. */
  describedBy?: string;
  className?: string;
}

function matches(file: File, accept: string) {
  return accept.split(",").some((type) => (type.endsWith("/*") ? file.type.startsWith(type.slice(0, -1)) : file.type === type));
}

/** The dashed "add a file" box: click to choose, or drop files on it. */
export default function UploadZone({ label, hint, accept, multiple = false, onFiles, invalid = false, describedBy, className }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function take(list: FileList | null) {
    const files = Array.from(list ?? []).filter((file) => matches(file, accept));
    if (files.length > 0) onFiles(multiple ? files : files.slice(0, 1));
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        tabIndex={-1}
        aria-hidden="true"
        className="hidden"
        onChange={(event) => {
          take(event.target.files);
          // Lets the same file be picked again after it's removed.
          event.target.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          take(event.dataTransfer.files);
        }}
        aria-describedby={describedBy}
        className={cn(
          "flex min-h-11 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-300 bg-neutral-50/60 p-3 text-center transition-[background-color,border-color,transform] duration-150 hover:border-neutral-500 hover:bg-neutral-50 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900",
          dragging && "border-neutral-900 bg-neutral-100",
          invalid && "border-red-400",
          className,
        )}
      >
        <span className="grid size-9 place-items-center rounded-full bg-white shadow-sm ring-1 ring-neutral-200">
          <ArrowUpTrayIcon aria-hidden="true" className="size-4 text-neutral-600" strokeWidth={2} />
        </span>
        <span className="text-[13px] font-medium text-neutral-600">{label}</span>
        {hint ? <span className="text-xs leading-4 text-neutral-400">{hint}</span> : null}
      </button>
    </>
  );
}

"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RantScrap } from "./rant-scrap";
import { Composer } from "./composer";
import {
  getProofSnapshot,
  getServerProofSnapshot,
  subscribeProof,
} from "@/lib/verify-client";
import type { College, Rant } from "@/lib/data/types";

interface Props {
  initialRants: Rant[];
  /** the college whose wall this is (undefined = the global feed) */
  college?: College;
  /** all colleges, so cards can label themselves */
  colleges: College[];
  returnPath: string;
}

/**
 * A stretch of the wall: newest first, with the composer (when a specific
 * college's wall is open) and the proof gate wired in.
 */
export function Wall({ initialRants, college, colleges, returnPath }: Props) {
  const [rants, setRants] = useState<Rant[]>(initialRants);
  const proof = useSyncExternalStore(subscribeProof, getProofSnapshot, getServerProofSnapshot);
  const router = useRouter();

  const collegeBySlug = useMemo(() => {
    const map = new Map(colleges.map((c) => [c.slug, c]));
    if (college) map.set(college.slug, college);
    return map;
  }, [colleges, college]);

  function onPosted(rant: Rant) {
    setRants((prev) => [rant, ...prev]);
  }

  function onGone(id: string) {
    setRants((prev) => prev.filter((r) => r.id !== id));
  }

  function onProofMissing() {
    router.push(`/verify?next=${encodeURIComponent(returnPath)}`);
  }

  return (
    <div>
      {college && <Composer college={college} proof={proof} onPosted={onPosted} />}

      {rants.length === 0 ? (
        <div className="card mx-auto mt-10 max-w-xl p-10 text-center">
          <p className="display display-2">This wall is blank.</p>
          <p className="meta mx-auto mt-2 max-w-[26rem]">
            Nobody has posted anything yet. The wall is waiting — bring receipts.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rants.map((rant) => (
            <RantScrap
              key={rant.id}
              rant={rant}
              college={collegeBySlug.get(rant.college) ?? collegeBySlug.values().next().value!}
              returnPath={returnPath}
              onGone={onGone}
              onProofMissing={onProofMissing}
            />
          ))}
        </div>
      )}

      {!proof && (
        <p className="meta mt-8 text-center">
          Lines only light up for{" "}
          <Link
            href={`/verify?next=${encodeURIComponent(returnPath)}`}
            className="link-accent"
          >
            verified students
          </Link>{" "}
          — it takes about 40 seconds and nothing gets stored.
        </p>
      )}
    </div>
  );
}

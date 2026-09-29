"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { submitReviewAction, type ContributeState } from "@/app/contribute/actions";
import { getCollege, collegePrograms, searchEntities, getProgram } from "@/lib/data/db";
import { COLLEGES } from "@/lib/data/colleges";
import { DIMENSIONS, METRIC_GROUPS } from "@/lib/data/dimensions";
import { cn } from "@/lib/utils";

const POPULAR_COLLEGES = [
  { id: "pulchowk", name: "Pulchowk Campus (IOE)", city: "Lalitpur" },
  { id: "aarambh", name: "Aarambh College", city: "Sanepa" },
  { id: "chautari", name: "Chautari Institute", city: "Putalisadak" },
  { id: "himal-tech", name: "Himalaya College of Engineering", city: "Chyasal" },
  { id: "kantipur-mgmt", name: "Kantipur City College", city: "Putalisadak" },
];

const BATCH_PRESETS = ["2081", "2080", "2079", "2078", "2077", "Alumni"];

const FEE_PRESETS = [
  "Under 4 Lakhs",
  "4L – 8 Lakhs",
  "8L – 12 Lakhs",
  "12L – 16 Lakhs",
  "16 Lakhs+",
];

const CAMPUS_TEA_BADGES = [
  { id: "killer-momo", label: "Killer Canteen Momo", emoji: "🥟", positive: true },
  { id: "attendance-police", label: "Strict Attendance Police", emoji: "🚨", positive: false },
  { id: "rooftop-vibe", label: "Legendary Rooftop Chill", emoji: "☕", positive: true },
  { id: "wifi-struggle", label: "WiFi Drops During Deadlines", emoji: "📶", positive: false },
  { id: "profs-care", label: "Profs Actually Teach", emoji: "🧑‍🏫", positive: true },
  { id: "zero-politics", label: "Zero Politics Zone", emoji: "🕊️", positive: true },
  { id: "hackathon-crowd", label: "Active Tech & Coding Crowd", emoji: "💻", positive: true },
  { id: "admin-delay", label: "Admin Queue Moves Like Snail", emoji: "🐌", positive: false },
  { id: "bus-grind", label: "College Bus Commute Life", emoji: "🚌", positive: null },
  { id: "hidden-fees", label: "Surprise Exam & Lab Fees", emoji: "💸", positive: false },
  { id: "library-zen", label: "Library is a True Sanctuary", emoji: "📖", positive: true },
  { id: "hands-on", label: "Solid Hands-on Practical Work", emoji: "🛠️", positive: true },
];

const initial: ContributeState = { error: null };

export function ContributeStepFlow() {
  const [state, formAction, pending] = useActionState(submitReviewAction, initial);
  
  // Step state
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Form values
  const [collegeQuery, setCollegeQuery] = useState("");
  const [collegeId, setCollegeId] = useState("");
  const [programId, setProgramId] = useState("");
  const [batch, setBatch] = useState("2080");
  const [paidFees, setPaidFees] = useState("");
  const [text, setText] = useState("");
  const [wishIKnew, setWishIKnew] = useState("");
  const [dims, setDims] = useState<Record<string, number>>({});
  const [selectedBadges, setSelectedBadges] = useState<string[]>([]);
  const [matchOpen, setMatchOpen] = useState(false);
  const [activeGroup, setActiveGroup] = useState<string>("teaching");
  const [showMobilePreview, setShowMobilePreview] = useState(false);

  const college = collegeId ? getCollege(collegeId) : null;
  const programOptions = collegeId ? collegePrograms(collegeId) : [];
  const program = programId ? getProgram(programId) : null;

  const pickCollege = (id: string) => {
    setCollegeId(id);
    const c = getCollege(id);
    setCollegeQuery(c?.name ?? id);
    setMatchOpen(false);
    const progs = collegePrograms(id);
    if (progs.length > 0) {
      setProgramId(progs[0].programId);
    } else {
      setProgramId("");
    }
  };

  const toggleBadge = (badgeLabel: string) => {
    setSelectedBadges((prev) =>
      prev.includes(badgeLabel) ? prev.filter((b) => b !== badgeLabel) : [...prev, badgeLabel]
    );
  };

  const scoredCount = Object.keys(dims).length;
  const isTextValid = text.trim().length >= 20;

  // Combine badges into review text if submitted
  const fullReviewText = selectedBadges.length > 0 && !text.includes("Campus Badges:")
    ? `${text.trim()}${text.trim() ? "\n\n" : ""}Campus highlights: ${selectedBadges.join(" · ")}`
    : text;

  return (
    <div className="relative">
      {/* Top Step Progress Bar */}
      <div className="mb-8 overflow-hidden rounded-md border border-line bg-paper-2 p-2 dark:border-white/10 dark:bg-night-2">
        <div className="grid grid-cols-4 gap-2 text-center text-xs">
          {([
            { num: 1, label: "Campus", icon: "🏫" },
            { num: 2, label: "Vibe & Radar", icon: "⚡" },
            { num: 3, label: "Tea Badges", icon: "🏷️" },
            { num: 4, label: "The Review", icon: "✍️" },
          ] satisfies { num: 1 | 2 | 3 | 4; label: string; icon: string }[]).map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => {
                if (s.num === 1 || collegeId) setStep(s.num);
              }}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-sm py-2 font-mono text-[0.68rem] uppercase tracking-wider transition-all",
                step === s.num
                  ? "bg-ink font-bold text-paper shadow-sm dark:bg-cream dark:text-night"
                  : step > s.num
                    ? "bg-surface text-ink hover:bg-line/40 dark:bg-night dark:text-cream"
                    : "text-mut opacity-60"
              )}
            >
              <span>{s.icon}</span>
              <span className="hidden sm:inline">{s.label}</span>
              <span className="sm:hidden">{s.num}</span>
              {step > s.num && <span className="text-signal">✓</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        {/* Main Step Content */}
        <div className="rounded-md border border-line bg-surface p-6 shadow-sm dark:border-white/10 dark:bg-night-2">
          {state.error && (
            <div role="alert" className="mb-6 rounded-sm border border-bad/50 bg-bad/10 p-3.5 text-sm text-bad">
              <span className="font-bold">Notice:</span> {state.error}
            </div>
          )}

          <form action={formAction} id="review-form">
            <input type="hidden" name="collegeId" value={collegeId} />
            <input type="hidden" name="programId" value={programId} />
            <input type="hidden" name="batch" value={batch} />
            <input type="hidden" name="paidFees" value={paidFees} />
            <input type="hidden" name="text" value={fullReviewText} />
            <input type="hidden" name="wishIKnew" value={wishIKnew} />
            {Object.entries(dims).map(([id, v]) => (
              <input key={id} type="hidden" name={`dim:${id}`} value={v} />
            ))}

            {/* STEP 1: The Campus */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-ink dark:text-cream">
                      Step 1: Which campus are you reporting on?
                    </h2>
                    <span className="stamp-badge border-signal text-signal">
                      1 / 4
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-mut">
                    Pick your institution and the program you experienced first-hand.
                  </p>
                </div>

                {/* College Search / Autocomplete */}
                <div className="relative">
                  <label className="microlabel mb-1.5 block">Search College Name</label>
                  <div className="relative">
                    <input
                      value={collegeQuery}
                      onChange={(e) => {
                        setCollegeQuery(e.target.value);
                        if (getCollege(e.target.value)?.name !== e.target.value) setCollegeId("");
                      }}
                      onFocus={() => setMatchOpen(true)}
                      onBlur={() => setTimeout(() => setMatchOpen(false), 200)}
                      placeholder="Type campus name (e.g. Pulchowk, Aarambh, KU...)"
                      className="w-full rounded-sm border border-line bg-paper px-4 py-3 text-sm outline-none placeholder:text-mut focus:border-signal dark:border-white/15 dark:bg-night dark:text-cream"
                    />
                    {collegeId && (
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-good">
                        ✓ Selected
                      </span>
                    )}
                  </div>

                  {matchOpen && collegeQuery.trim() && !college && (
                    <div className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-sm border border-line bg-paper shadow-2xl dark:border-white/15 dark:bg-night">
                      {(() => {
                        const hits = searchEntities(collegeQuery, 8).filter((h) => h.type === "college");
                        return hits.length ? (
                          hits.map((h) => (
                            <button
                              key={h.id}
                              type="button"
                              onMouseDown={() => pickCollege(h.id)}
                              className="flex w-full items-center justify-between gap-3 border-b border-line/40 px-4 py-2.5 text-left text-sm text-ink transition-colors hover:bg-signal/10 dark:border-white/5 dark:text-cream"
                            >
                              <span className="font-semibold">{h.title}</span>
                              <span className="font-mono text-xs text-mut">{h.meta}</span>
                            </button>
                          ))
                        ) : (
                          <div className="p-3 text-xs text-mut">
                            Campus not found in quick search. You can pick from popular suggestions below.
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {/* Popular shortcuts */}
                  <div className="mt-3">
                    <span className="microlabel mr-2 inline-block">Popular:</span>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {POPULAR_COLLEGES.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => pickCollege(c.id)}
                          className={cn(
                            "rounded-pill border px-2.5 py-1 text-xs transition-colors",
                            collegeId === c.id
                              ? "border-signal bg-signal text-paper font-semibold"
                              : "border-line text-ink/75 hover:border-ink hover:text-ink dark:border-white/15 dark:text-cream/80"
                          )}
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Program Selector */}
                <div>
                  <label className="microlabel mb-1.5 block">Program / Faculty</label>
                  <select
                    value={programId}
                    onChange={(e) => setProgramId(e.target.value)}
                    disabled={!college}
                    className="w-full rounded-sm border border-line bg-paper px-3.5 py-2.5 text-sm outline-none focus:border-signal disabled:opacity-40 dark:border-white/15 dark:bg-night dark:text-cream"
                  >
                    <option value="">{college ? "Choose program..." : "Select a college first"}</option>
                    {programOptions.map((cp) => {
                      const p = getProgram(cp.programId);
                      return (
                        <option key={cp.programId} value={cp.programId}>
                          {p?.name ?? cp.programId} ({p?.level ?? "Bachelor"})
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Batch & Paid Fees */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="microlabel mb-1.5 block">Batch Year</label>
                    <div className="mb-2 flex flex-wrap gap-1.5">
                      {BATCH_PRESETS.map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setBatch(b)}
                          className={cn(
                            "rounded-pill border px-2.5 py-0.5 font-mono text-xs transition-colors",
                            batch === b
                              ? "border-ink bg-ink text-paper dark:border-cream dark:bg-cream dark:text-night"
                              : "border-line text-mut hover:border-ink hover:text-ink dark:border-white/15"
                          )}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                    <input
                      value={batch}
                      onChange={(e) => setBatch(e.target.value)}
                      placeholder="e.g. 2080"
                      className="w-full rounded-sm border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-signal dark:border-white/15 dark:bg-night dark:text-cream"
                    />
                  </div>

                  <div>
                    <label className="microlabel mb-1.5 block">Fees You Paid (Approx)</label>
                    <div className="mb-2 flex flex-wrap gap-1.5">
                      {FEE_PRESETS.slice(0, 3).map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setPaidFees(f)}
                          className={cn(
                            "rounded-pill border px-2 py-0.5 text-[0.65rem] transition-colors",
                            paidFees === f
                              ? "border-signal bg-signal/15 text-signal font-semibold"
                              : "border-line text-mut hover:border-ink dark:border-white/15"
                          )}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                    <input
                      value={paidFees}
                      onChange={(e) => setPaidFees(e.target.value)}
                      placeholder="e.g. Rs 5.5 Lakhs total"
                      className="w-full rounded-sm border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-signal dark:border-white/15 dark:bg-night dark:text-cream"
                    />
                  </div>
                </div>

                <div className="pt-4 text-right">
                  <button
                    type="button"
                    disabled={!college || !programId}
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-2 rounded-pill bg-ink px-6 py-2.5 font-mono text-[0.72rem] uppercase tracking-wider text-paper transition-all hover:bg-signal disabled:opacity-40 dark:bg-cream dark:text-night"
                  >
                    <span>Next: Vibe Radar</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: The Vibe & Radar */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-ink dark:text-cream">
                      Step 2: Score the Campus Dimensions
                    </h2>
                    <p className="mt-1 text-sm text-mut">
                      Rate only what you actually experienced. At least 1 required.
                    </p>
                  </div>
                  <span className="stamp-badge border-good text-good">
                    {scoredCount} Scored
                  </span>
                </div>

                {/* Category Tabs */}
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                  {METRIC_GROUPS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setActiveGroup(g.id)}
                      className={cn(
                        "rounded-pill border px-3 py-1 text-xs whitespace-nowrap transition-colors",
                        activeGroup === g.id
                          ? "border-ink bg-ink text-paper dark:border-cream dark:bg-cream dark:text-night"
                          : "border-line bg-transparent text-ink/70 hover:border-ink dark:border-white/15 dark:text-cream/70"
                      )}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>

                {/* Dimension scoring list for active group */}
                <div className="space-y-3 rounded-md border border-line/60 bg-paper/60 p-4 dark:border-white/10 dark:bg-night/50">
                  {DIMENSIONS.filter((d) => d.group === activeGroup).map((d) => {
                    const currentVal = dims[d.id];
                    return (
                      <div
                        key={d.id}
                        className="flex flex-col justify-between gap-2 border-b border-line/40 py-2 sm:flex-row sm:items-center dark:border-white/5"
                      >
                        <div>
                          <p className="text-sm font-medium text-ink dark:text-cream">{d.label}</p>
                          <p className="text-xs text-mut">{d.phrasing}</p>
                        </div>
                        <div className="flex items-center gap-1.5 self-end sm:self-center">
                          {[
                            { val: 1, label: "Solid", icon: "👍", color: "text-good border-good bg-good/15" },
                            { val: 0, label: "Mixed", icon: "🤷", color: "text-mixed border-mixed bg-mixed/15" },
                            { val: -1, label: "Struggling", icon: "👎", color: "text-bad border-bad bg-bad/15" },
                          ].map((opt) => (
                            <button
                              key={opt.val}
                              type="button"
                              onClick={() => {
                                setDims((prev) => {
                                  if (prev[d.id] === opt.val) {
                                    const next = { ...prev };
                                    delete next[d.id];
                                    return next;
                                  }
                                  return { ...prev, [d.id]: opt.val };
                                });
                              }}
                              className={cn(
                                "flex items-center gap-1 rounded-sm border px-2.5 py-1 text-xs transition-transform active:scale-95",
                                currentVal === opt.val
                                  ? opt.color + " font-bold shadow-xs scale-105"
                                  : "border-line text-mut hover:border-ink/50 dark:border-white/15"
                              )}
                            >
                              <span>{opt.icon}</span>
                              <span className="text-[0.68rem]">{opt.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="font-mono text-xs uppercase tracking-wider text-mut hover:text-ink dark:hover:text-cream"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    disabled={scoredCount === 0}
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-2 rounded-pill bg-ink px-6 py-2.5 font-mono text-[0.72rem] uppercase tracking-wider text-paper transition-all hover:bg-signal disabled:opacity-40 dark:bg-cream dark:text-night"
                  >
                    <span>Next: Tea Badges</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Campus Tea Badges */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-ink dark:text-cream">
                      Step 3: Drop the Campus Tea
                    </h2>
                    <p className="mt-1 text-sm text-mut">
                      Tap the instant badges that sum up daily life on this campus.
                    </p>
                  </div>
                  <span className="stamp-badge border-signal text-signal">
                    {selectedBadges.length} Active
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {CAMPUS_TEA_BADGES.map((b) => {
                    const isSelected = selectedBadges.includes(b.label);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => toggleBadge(b.label)}
                        className={cn(
                          "flex items-center gap-3 rounded-md border p-3 text-left transition-all active:scale-98",
                          isSelected
                            ? "border-signal bg-signal/10 text-ink shadow-xs dark:text-cream"
                            : "border-line bg-paper/50 text-ink/75 hover:border-ink/40 dark:border-white/10 dark:bg-night dark:text-cream/80"
                        )}
                      >
                        <span className="text-xl">{b.emoji}</span>
                        <div className="flex-1">
                          <p className="text-xs font-semibold leading-tight">{b.label}</p>
                        </div>
                        <span
                          className={cn(
                            "size-5 rounded-full border text-center text-xs leading-4 transition-colors",
                            isSelected
                              ? "border-signal bg-signal text-white"
                              : "border-line text-transparent dark:border-white/20"
                          )}
                        >
                          ✓
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-sm border border-dashed border-line p-3 dark:border-white/15">
                  <p className="text-xs text-mut">
                    💡 <span className="font-semibold text-ink dark:text-cream">Tip:</span> These badges appear right on your review card and help other students filter reviews in search.
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="font-mono text-xs uppercase tracking-wider text-mut hover:text-ink dark:hover:text-cream"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="inline-flex items-center gap-2 rounded-pill bg-ink px-6 py-2.5 font-mono text-[0.72rem] uppercase tracking-wider text-paper transition-all hover:bg-signal dark:bg-cream dark:text-night"
                  >
                    <span>Next: Written Truth</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: Written Review & Wish I Knew */}
            {step === 4 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-ink dark:text-cream">
                    Step 4: The Unfiltered Reality
                  </h2>
                  <p className="mt-1 text-sm text-mut">
                    What students actually wish someone had told them on admission day.
                  </p>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="microlabel">The Weekly Reality (Min 20 chars)</label>
                    <span
                      className={cn(
                        "font-mono text-[0.65rem]",
                        isTextValid ? "text-good" : "text-bad"
                      )}
                    >
                      {text.trim().length} / 20 chars
                    </span>
                  </div>
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={4}
                    placeholder="Tell it straight: How are the classes, the faculty mood, the exam prep, and the crowd vibe? Avoid consultant speak."
                    className="w-full resize-none rounded-sm border border-line bg-paper px-4 py-3 text-sm leading-relaxed outline-none placeholder:text-mut focus:border-signal dark:border-white/15 dark:bg-night dark:text-cream"
                  />
                </div>

                <div className="rounded-md border-2 border-signal/40 bg-signal/5 p-4 dark:border-signal/30">
                  <label className="microlabel mb-1 block text-signal">
                    🌟 &ldquo;Wish I knew before enrolling&rdquo; (The Golden Nugget)
                  </label>
                  <textarea
                    value={wishIKnew}
                    onChange={(e) => setWishIKnew(e.target.value)}
                    rows={2}
                    placeholder="e.g. Bring your own laptop charger every day; the library 3rd floor is the only quiet zone; attendance is non-negotiable."
                    className="w-full resize-none rounded-sm border border-signal/30 bg-surface px-3 py-2 text-sm outline-none placeholder:text-mut focus:border-signal dark:bg-night dark:text-cream"
                  />
                </div>

                <div className="flex items-center justify-between border-t border-line pt-5 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="font-mono text-xs uppercase tracking-wider text-mut hover:text-ink dark:hover:text-cream"
                  >
                    ← Back
                  </button>

                  <button
                    type="submit"
                    disabled={pending || !college || !programId || !isTextValid || scoredCount === 0}
                    className="inline-flex items-center gap-2 rounded-pill bg-signal px-7 py-3 font-mono text-[0.72rem] font-bold uppercase tracking-widest text-paper shadow-md transition-all hover:bg-signal-deep hover:shadow-lg disabled:opacity-40"
                  >
                    {pending ? (
                      <>
                        <span className="animate-spin">⏳</span>
                        <span>Filing Review…</span>
                      </>
                    ) : (
                      <>
                        <span>Spill The Tea · Submit Review</span>
                        <span>🚀</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Live Card Preview Column */}
        <aside className="sticky top-20 space-y-4">
          <div className="flex items-center justify-between">
            <span className="microlabel text-ink dark:text-cream">
              Live Review Preview
            </span>
            <span className="stamp-badge border-signal text-signal">
              Instant Dispatch
            </span>
          </div>

          {/* Tactile Review Card Mockup */}
          <div className="zine-card tape-strip relative overflow-hidden rounded-md border border-line bg-surface p-5 shadow-lift dark:border-white/15 dark:bg-night-2">
            <div className="flex items-start justify-between gap-3 border-b border-line pb-3 dark:border-white/10">
              <div>
                <span className="rounded-xs bg-ink px-1.5 py-0.5 font-mono text-[0.62rem] font-bold uppercase tracking-wider text-paper dark:bg-cream dark:text-night">
                  {college ? college.name : "Select a Campus"}
                </span>
                <p className="mt-1 text-xs font-semibold text-mut">
                  {program ? program.name : "Program"} · Batch {batch || "2080"}
                </p>
              </div>
              <span className="stamp-badge border-good text-good">
                Verified
              </span>
            </div>

            {/* Badges Display */}
            {selectedBadges.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1">
                {selectedBadges.map((b) => (
                  <span
                    key={b}
                    className="rounded-pill border border-signal/30 bg-signal/10 px-2 py-0.5 text-[0.62rem] font-medium text-signal"
                  >
                    {b}
                  </span>
                ))}
              </div>
            )}

            {/* Body */}
            <div className="mt-3">
              <p className="text-xs leading-relaxed text-ink/85 dark:text-cream/90">
                {text.trim() || (
                  <span className="italic text-mut">
                    &ldquo;Your honest dispatch will render here in real-time as you write...&rdquo;
                  </span>
                )}
              </p>
            </div>

            {/* Wish I Knew Quote */}
            {wishIKnew.trim() && (
              <div className="mt-3 rounded-sm border border-line/80 bg-paper/90 p-2.5 dark:border-white/10 dark:bg-night">
                <p className="font-mono text-[0.58rem] uppercase tracking-wider text-signal">
                  Wish I knew:
                </p>
                <p className="note text-xs text-ink/80 dark:text-cream/80">
                  &ldquo;{wishIKnew}&rdquo;
                </p>
              </div>
            )}

            {/* Dimension Indicators */}
            {scoredCount > 0 && (
              <div className="mt-4 border-t border-line/60 pt-3 dark:border-white/10">
                <p className="microlabel mb-1 text-[0.6rem]">Scored Dimensions ({scoredCount}):</p>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(dims).map(([id, v]) => {
                    const d = DIMENSIONS.find((x) => x.id === id);
                    return (
                      <span
                        key={id}
                        className={cn(
                          "rounded-xs px-1.5 py-0.5 font-mono text-[0.6rem]",
                          v === 1
                            ? "bg-good/15 text-good"
                            : v === -1
                              ? "bg-bad/15 text-bad"
                              : "bg-mixed/15 text-mixed"
                        )}
                      >
                        {d?.short || id}: {v === 1 ? "▲" : v === -1 ? "▼" : "•"}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-4 flex items-center justify-between border-t border-line/40 pt-2 text-[0.62rem] text-mut dark:border-white/5">
              <span>thaha student dispatch</span>
              <span>{paidFees ? `Fees: ${paidFees}` : "Unfiltered review"}</span>
            </div>
          </div>

          <div className="rounded-sm border border-line bg-paper-2 p-3 text-xs leading-relaxed text-mut dark:border-white/10 dark:bg-night">
            🛡️ <b>Trust Promise:</b> We don&apos;t accept payment from colleges to hide, promote, or re-order reviews. Every student dispatch is protected.
          </div>
        </aside>
      </div>
    </div>
  );
}

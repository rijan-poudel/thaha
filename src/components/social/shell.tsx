"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Heart,
  Home as HomeIcon,
  Menu,
  Plus,
  Search,
  SquarePlus,
  UserRound,
  Check,
} from "lucide-react";
import { SPRING, ToastStack, useMagnetic } from "./motion";
import { PersonAvatar } from "./avatar";
import { ThemeSync, ThemeToggle } from "./theme";
import { useSocial } from "./store";
import { ComposeModal } from "./compose";
import { Onboarding } from "./onboarding";
import { PanelMenu } from "./menu";
import {
  PANEL_TYPES,
  usePanels,
  useSidebarMode,
  type PanelType,
} from "./prefs";
import { ExtraPanelContent } from "./panels";
import { ME, collegeBySlug, studentByUsername } from "@/lib/social/data";

/**
 * The Threads-world shell: a left sidebar (labels when it fits, icon rail
 * when panels need the room — the real app's exact behavior), and a
 * horizontally scrolling row of rounded panels. The first panel is whatever
 * route you're on; more panels (search, activity, profile, events,
 * colleges) pin to its right and each scroll independently. The shell lives
 * in the (app) layout, so panels persist while the anchor route navigates.
 */

function titleForPathname(pathname: string): string {
  if (pathname === "/") return "For you";
  if (pathname === "/explore") return "Search";
  if (pathname === "/colleges") return "Colleges";
  if (pathname === "/events") return "Events";
  if (pathname === "/notifications") return "Activity";
  if (pathname === "/profile") return "Profile";
  const college = pathname.match(/^\/college\/([^/]+)/);
  if (college) {
    return collegeBySlug(decodeURIComponent(college[1]))?.name ?? "Campus";
  }
  const user = pathname.match(/^\/u\/([^/]+)/);
  if (user) {
    return studentByUsername(decodeURIComponent(user[1]))?.name ?? "Profile";
  }
  if (pathname.startsWith("/post/")) return "Thread";
  return "Campus Nepal";
}

const PANEL_META: Record<PanelType, { label: string }> = {
  search: { label: "Search" },
  activity: { label: "Activity" },
  profile: { label: "Profile" },
  events: { label: "Events" },
  colleges: { label: "Colleges" },
};

function BrandGlyph() {
  return (
    <span className="brandGlyph" aria-hidden="true">
      थ
    </span>
  );
}

/** One sidebar row — label mode, or the icon rail when collapsed. Icons
 * render at Threads' lighter stroke, and the active row's glyph fills in
 * (filled house, heart, person — the real app's behavior). */
function SideItem({
  active,
  label,
  icon,
  rail,
  onClick,
  href,
  shortcut,
}: {
  active?: boolean;
  label: string;
  icon?: ReactNode;
  rail: boolean;
  onClick?: () => void;
  href?: string;
  /** Keyboard shortcut shown in the rail tooltip, e.g. "/". */
  shortcut?: string;
}) {
  const className = `sideItem${active ? " active" : ""}`;
  // Rail mode is icon-only, so the label rides in an ink tooltip that
  // springs out of the glyph (aria-label still carries it for readers).
  // The keyboard shortcut rides along — discoverability without chrome.
  const tip = shortcut ? `${label} — ${shortcut}` : label;
  const hint = rail ? { "aria-label": label, "data-tip": tip } : {};
  // Only glyphs that read well solid (house, heart, person) fill when the
  // row is active — Search and New post stay outlined, like the real app.
  const fillsGlyph =
    active && (label === "For you" || label === "Activity" || label === "Profile");
  const renderedIcon =
    isValidElement<{ fill?: string; strokeWidth?: number }>(icon)
      ? cloneElement(icon, {
          fill: fillsGlyph ? "currentColor" : "none",
          strokeWidth: 1.8,
        })
      : icon;
  const content = (
    <>
      {renderedIcon}
      <span className="sideLabel">{label}</span>
    </>
  );
  if (href) {
    return (
      <Link
        href={href}
        className={className}
        aria-current={active ? "page" : undefined}
        {...hint}
      >
        {content}
      </Link>
    );
  }
  return (
    <button
      className={className}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      {...hint}
    >
      {content}
    </button>
  );
}

/** Text wordmark shared with the (auth) group's layout. */
export function BrandMark() {
  return (
    <div className="brandMark">
      Campus <span>Nepal</span>
    </div>
  );
}

function Wordmark() {
  return (
    <span className="wordmark">
      Campus <span>Nepal</span>
    </span>
  );
}

function ExtraPanel({
  type,
  onClose,
}: {
  type: PanelType;
  onClose: () => void;
}) {
  const { label } = PANEL_META[type];
  return (
    <motion.section
      className="panelColumn extra"
      data-panel={type}
      aria-label={`${label} panel`}
      layout
      initial={{ opacity: 0, x: 32 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 32, transition: { duration: 0.15, ease: "easeIn" } }}
      transition={{ type: "spring", stiffness: 380, damping: 36 }}
    >
      {type === "search" ? (
        // The search panel carries the input in its header, like the real app.
        <ExtraPanelContent type="search" onClose={onClose} />
      ) : (
        <>
          <header className="panelHeader">
            <h2 className="panelTitle">{label}</h2>
            <PanelMenu label={label} onClose={onClose} />
          </header>
          <div className="panelBody">
            <ExtraPanelContent type={type} onClose={onClose} />
          </div>
        </>
      )}
    </motion.section>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { openCompose, composeOpen } = useSocial();
  const [panels, setPanels] = usePanels();
  const [sidebarPref, setSidebarPref] = useSidebarMode();
  const viewportRef = useRef<HTMLElement | null>(null);
  const pendingScroll = useRef<PanelType | null>(null);

  const title = titleForPathname(pathname);
  const me = studentByUsername(ME)!;
  const [addOpen, setAddOpen] = useState(false);
  // Layout transitions (sidebar width, panels padding) arm only after the
  // stored prefs have already snapped in: a short timer past mount. Without
  // this, every page load plays the sidebar gliding 264 -> 76 (rail pref)
  // and the feed's padding gliding 92 -> 280 (expanded pref, panel open).
  // No motion for load; motion for interaction. A timer rather than rAF —
  // throttled tabs may never deliver a frame, but timers eventually fire.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 60);
    return () => clearTimeout(t);
  }, []);

  // Threads rule: labels until panels need the room, then the icon rail.
  const sidebarMode = sidebarPref ?? (panels.length > 0 ? "rail" : "expanded");
  const rail = sidebarMode === "rail";

  const scrollToPanel = useCallback((type: PanelType | "anchor") => {
    const el = viewportRef.current?.querySelector(`[data-panel="${type}"]`);
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    el?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      inline: "end",
      block: "nearest",
    });
  }, []);

  const openPanel = useCallback(
    (type: PanelType) => {
      if (panels.includes(type)) {
        scrollToPanel(type);
        return;
      }
      pendingScroll.current = type;
      setPanels([...panels, type]);
    },
    [panels, setPanels, scrollToPanel],
  );

  const closePanel = useCallback(
    (type: PanelType) => {
      setPanels(panels.filter((item) => item !== type));
    },
    [panels, setPanels],
  );

  useEffect(() => {
    if (!pendingScroll.current) return;
    const type = pendingScroll.current;
    pendingScroll.current = null;
    scrollToPanel(type);
  }, [panels, scrollToPanel]);

  // Keyboard first: "/" opens (or refocuses) search, "n" opens the
  // composer. Guarded against typing contexts and browser chords — plain
  // keys only, and never while the user is already in a field.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (typing) return;
      if (event.key === "/") {
        event.preventDefault();
        const input = viewportRef.current?.querySelector<HTMLInputElement>(
          "[data-search-input]",
        );
        if (input) input.focus({ preventScroll: true });
        else router.push("/explore");
      } else if (event.key === "n") {
        event.preventDefault();
        openCompose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openCompose, router]);

  const goHome = useCallback(() => {
    if (pathname === "/") scrollToPanel("anchor");
    else router.push("/");
  }, [pathname, router, scrollToPanel]);

  return (
    <div
      className={`shell${rail ? " rail" : ""}${
        panels.length > 0 ? " hasPanels" : ""
      }${ready ? " ready" : ""}`}
    >
      <header className="mobileHeader">
        <Link href="/" className="brandMark" aria-label="Campus Nepal home">
          Campus <span>Nepal</span>
        </Link>
        <Link href="/sign-in" className="loginButton">
          Log in
        </Link>
        <ThemeToggle />
      </header>

      <aside className={`sidebar${rail ? " rail" : ""}`} aria-label="Primary">
        <div className="sideTop">
          <Link href="/" className="sideBrand" aria-label="Campus Nepal home">
            {rail ? <BrandGlyph /> : <Wordmark />}
          </Link>
          {!rail && (
            <button
              className="iconButton"
              aria-label="Collapse sidebar"
              onClick={() => setSidebarPref("rail")}
            >
              <Menu size={22} />
            </button>
          )}
          {!rail && <ThemeToggle />}
        </div>

        <nav className="sideNav" aria-label="Primary">
          <SideItem
            active={pathname === "/"}
            label="For you"
            icon={<HomeIcon size={24} />}
            rail={rail}
            onClick={goHome}
          />
          <SideItem
            label="New post"
            icon={<Plus size={24} />}
            rail={rail}
            onClick={() => openCompose()}
            shortcut="n"
          />
          <SideItem
            active={pathname.startsWith("/explore")}
            label="Search"
            icon={<Search size={24} />}
            rail={rail}
            href="/explore"
            shortcut="/"
          />
          <SideItem
            active={pathname.startsWith("/notifications")}
            label="Activity"
            icon={<Heart size={24} />}
            rail={rail}
            href="/notifications"
          />
          <SideItem
            active={pathname === "/profile" || pathname.startsWith("/u/")}
            label="Profile"
            icon={<UserRound size={24} />}
            rail={rail}
            href="/profile"
          />

          {!rail && (
            <div className="sideGroup">
              <span className="sideGroupLabel">
                Other feeds
                <button
                  className="sideGroupEdit"
                  onClick={() => setAddOpen(true)}
                >
                  Edit
                </button>
              </span>
              <SideItem
                active={pathname.startsWith("/colleges")}
                label="Colleges"
                rail={rail}
                href="/colleges"
              />
              <SideItem
                active={pathname.startsWith("/events")}
                label="Events"
                rail={rail}
                href="/events"
              />
            </div>
          )}
        </nav>

        <div className="sideBottom">
          {rail && (
            <>
              <ThemeToggle />
              <button
                className="iconButton"
                aria-label="Expand sidebar"
                data-tip="Expand"
                onClick={() => setSidebarPref("expanded")}
              >
                <Menu size={24} />
              </button>
            </>
          )}
          <Link href="/profile" aria-label="Your profile">
            <PersonAvatar seed={ME} src={me.avatar} size={40} className="avatar" />
          </Link>
        </div>
      </aside>

      <main className="panels" id="main" ref={viewportRef}>
        <section
          className="panelColumn anchor"
          data-panel="anchor"
          aria-label={title}
        >
          <header className="panelHeader">
            <h1 className="panelTitle">{title}</h1>
          </header>
          <div className="panelBody">
            <aside className="demoNotice" aria-label="About this demo">
              <strong>Portfolio demo.</strong>{" "}
              Sample posts, reviews, counts and events are fictional, not facts
              about the colleges shown.
            </aside>
            {/* Keyed by pathname so the CSS entrance replays per route —
                content visibility never depends on JS frames. */}
            <div className="pageFade" key={pathname}>
              {children}
            </div>
          </div>
        </section>

        <AnimatePresence mode="popLayout">
          {panels.map((type) => (
            <ExtraPanel key={type} type={type} onClose={() => closePanel(type)} />
          ))}
        </AnimatePresence>

        <AddPanelButton
          open={addOpen}
          onOpenChange={setAddOpen}
          panels={panels}
          onPick={openPanel}
        />
      </main>

      <AnimatePresence>
        {!composeOpen && <ComposeFab onClick={() => openCompose()} />}
      </AnimatePresence>

      <nav className="mobileNav" aria-label="Primary">
        <Link
          href="/"
          className={`iconButton${pathname === "/" ? " active" : ""}`}
          aria-label="Home"
        >
          <HomeIcon size={24} />
        </Link>
        <Link
          href="/explore"
          className={`iconButton${pathname.startsWith("/explore") ? " active" : ""}`}
          aria-label="Search"
        >
          <Search size={24} />
        </Link>
        <button
          onClick={() => openCompose()}
          className="mobileCompose"
          aria-label="Create a post"
        >
          <Plus size={22} />
        </button>
        <Link
          href="/notifications"
          className={`iconButton${pathname.startsWith("/notifications") ? " active" : ""}`}
          aria-label="Activity"
        >
          <Heart size={24} />
        </Link>
        <Link
          href="/profile"
          className={`iconButton${pathname.startsWith("/profile") ? " active" : ""}`}
          aria-label="Profile"
        >
          <UserRound size={24} />
        </Link>
      </nav>

      <ComposeModal />
      <Onboarding />
      <ToastStack />
      <ThemeSync />
    </div>
  );
}

/** The compose FAB — magnetically leans toward the cursor and pops away
 * while the composer modal owns the screen. */
function ComposeFab({ onClick }: { onClick: () => void }) {
  const magnetic = useMagnetic();
  return (
    <motion.button
      className="fab tipLeft"
      aria-label="Create a new post"
      data-tip="New post"
      onClick={onClick}
      style={magnetic.style}
      onPointerMove={magnetic.onPointerMove}
      onPointerLeave={magnetic.onPointerLeave}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0, transition: { duration: 0.12, ease: "easeIn" } }}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.92 }}
      transition={SPRING}
    >
      <Plus size={26} />
    </motion.button>
  );
}

/**
 * The "add a panel" affordance pinned to the right edge — a text-only menu
 * like the real app's. The sidebar's "Edit" opens the same menu; panels
 * already open get a check and scroll into view instead.
 */
function AddPanelButton({
  open,
  onOpenChange,
  panels,
  onPick,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  panels: PanelType[];
  onPick: (type: PanelType) => void;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        onOpenChange(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onOpenChange]);

  return (
    <div className="addPanelWrap" ref={wrapRef}>
      <button
        className="iconButton addPanelButton tipLeft"
        aria-label="Add a panel"
        data-tip="Add a panel"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => onOpenChange(!open)}
      >
        <SquarePlus size={22} strokeWidth={1.8} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="addPanelMenu"
            role="menu"
            aria-label="Add a panel"
            initial={{ opacity: 0, scale: 0.94, x: 6 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.96, x: 6, transition: { duration: 0.1, ease: "easeIn" } }}
            transition={SPRING}
          >
            <div className="addPanelTitle">Add a panel</div>
            {PANEL_TYPES.map((type) => {
              const isOpen = panels.includes(type);
              return (
                <button
                  key={type}
                  role="menuitem"
                  onClick={() => {
                    onOpenChange(false);
                    onPick(type);
                  }}
                >
                  <span>{PANEL_META[type].label}</span>
                  {isOpen && <Check size={16} className="menuCheck" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

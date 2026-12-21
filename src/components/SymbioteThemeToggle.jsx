import { useCallback, useEffect, useRef, useState } from "react";

export const SYMBIOTE_STORAGE_KEY = "hogwarts-symbiote-theme";

function readIsDark() {
  if (typeof document === "undefined") return false;
  return document.documentElement.dataset.theme === "dark";
}

function commitTheme(dark) {
  const value = dark ? "dark" : "light";
  document.documentElement.dataset.theme = value;
  try {
    localStorage.setItem(SYMBIOTE_STORAGE_KEY, value);
  } catch {}
}

/**
 * Smooth Lumos / Nox theme switcher using View Transitions radial wipe
 * without mix-blend-mode: difference color inversion or completion blinks.
 */
export default function SymbioteThemeToggle() {
  const buttonRef = useRef(null);
  const busyRef = useRef(false);
  const [isDark, setIsDark] = useState(readIsDark);

  useEffect(() => {
    let saved = null;
    try {
      saved = localStorage.getItem(SYMBIOTE_STORAGE_KEY);
    } catch {}
    if (saved === "dark" || saved === "light") {
      document.documentElement.dataset.theme = saved;
    }
    setIsDark(readIsDark());

    const onStorage = (event) => {
      if (event.key !== SYMBIOTE_STORAGE_KEY) return;
      const nextDark = event.newValue === "dark";
      document.documentElement.dataset.theme = nextDark ? "dark" : "light";
      setIsDark(nextDark);
    };

    const observer = new MutationObserver(() => {
      setIsDark(readIsDark());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener("storage", onStorage);
      observer.disconnect();
    };
  }, []);

  const handleToggle = useCallback(() => {
    if (busyRef.current) return;
    const nextDark = !readIsDark();
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (
      reduced ||
      typeof document.startViewTransition !== "function" ||
      document.hidden
    ) {
      commitTheme(nextDark);
      setIsDark(nextDark);
      return;
    }

    const rect = buttonRef.current?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 48;
    const y = rect ? rect.top + rect.height / 2 : 28;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    busyRef.current = true;
    document.documentElement.classList.add("theme-switching");

    const transition = document.startViewTransition(() => {
      commitTheme(nextDark);
      setIsDark(nextDark);
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 460,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {});

    transition.finished.finally(() => {
      document.documentElement.classList.remove("theme-switching");
      busyRef.current = false;
    });
  }, []);

  return (
    <button
      ref={buttonRef}
      type="button"
      className="symbiote-toggle-btn"
      aria-label={isDark ? "Switch to light mode (Lumos)" : "Switch to dark mode (Nox)"}
      aria-pressed={isDark}
      title={isDark ? "Cast Lumos — light parchment theme" : "Cast Nox — midnight castle theme"}
      onClick={handleToggle}
    >
      <span className="symbiote-toggle-btn__icon" aria-hidden="true">
        {isDark ? (
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </svg>
        )}
      </span>
      <span className="symbiote-toggle-btn__label">{isDark ? "Lumos" : "Nox"}</span>
    </button>
  );
}

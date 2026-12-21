import { useEffect, useRef, useState } from "react";

/**
 * Observes viewport intersection and page visibility so WebGL / R3F stages
 * only run GPU render loops while visible on screen and in an active tab.
 */
export function useViewportActive({ rootMargin = "160px", threshold = 0.01 } = {}) {
  const ref = useRef(null);
  const [intersecting, setIntersecting] = useState(true);
  const [hasEntered, setHasEntered] = useState(false);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document !== "undefined" ? document.visibilityState !== "hidden" : true,
  );

  useEffect(() => {
    const onVisibility = () => setTabVisible(document.visibilityState !== "hidden");
    document.addEventListener("visibilitychange", onVisibility);

    const node = ref.current;
    if (!node || typeof IntersectionObserver !== "function") {
      setHasEntered(true);
      setIntersecting(true);
      return () => document.removeEventListener("visibilitychange", onVisibility);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIntersecting(entry.isIntersecting);
        if (entry.isIntersecting) setHasEntered(true);
      },
      { rootMargin, threshold },
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [rootMargin, threshold]);

  return {
    ref,
    inView: intersecting && tabVisible,
    hasEntered,
  };
}

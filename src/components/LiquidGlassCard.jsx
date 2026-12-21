import { useEffect, useState } from "react";
import LiquidGlass from "liquid-glass-react";

/**
 * Wraps liquid-glass-react over an invisible in-flow sizer and uses absolute 50%/50%
 * positioning so all 5 internal overlay layers stack cleanly without drifting horizontally.
 */
export default function LiquidGlassCard({
  children,
  mode = "prominent",
  cornerRadius = 14,
  padding = "14px 16px",
  elasticity = 0.08,
  displacementScale = 36,
  blurAmount = 0.1,
  overLight,
  onClick,
  className = "",
}) {
  const [isDark, setIsDark] = useState(() =>
    typeof document !== "undefined" && document.documentElement.dataset.theme === "dark",
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.dataset.theme === "dark");
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  const resolvedOverLight = overLight ?? !isDark;

  return (
    <div className={`liquid-glass-host ${className}`.trim()}>
      <div className="liquid-glass-sizer" style={{ padding }} aria-hidden="true">
        {children}
      </div>
      <LiquidGlass
        mode={mode}
        cornerRadius={cornerRadius}
        padding={padding}
        elasticity={elasticity}
        displacementScale={displacementScale}
        blurAmount={blurAmount}
        saturation={145}
        aberrationIntensity={2}
        overLight={resolvedOverLight}
        onClick={onClick}
        className="hogwarts-liquid-glass"
        style={{ position: "absolute", top: "50%", left: "50%", width: "100%" }}
      >
        <div className="liquid-glass-content">{children}</div>
      </LiquidGlass>
    </div>
  );
}

import { useState } from "react";
import { HOGWARTS_HOUSES } from "../constants.js";
import Campus3DScene from "./Campus3DScene.jsx";
import HogwartsHouseCrest from "./HogwartsHouseCrest.jsx";
import LiquidGlassCard from "./LiquidGlassCard.jsx";
import LiquidLogo, { LIQUID_LOGO_PRESETS } from "./LiquidLogo.jsx";
import ShaderBackdrop, { SHADER_PRESETS } from "./ShaderBackdrop.jsx";

const GLASS_MODES = ["prominent", "standard", "polar", "shader"];

/**
 * Interactive Astronomy Tower & Enchantment Studio combining React Three Fiber,
 * Liquid Logo WebGL shaders, pure WebGL Highland skies, and Liquid Glass React.
 */
export default function InteractiveStudio({
  activeHouseId: controlledHouseId,
  onSelectHouse,
}) {
  const [wireframe, setWireframe] = useState(false);
  const [armillaryPaused, setArmillaryPaused] = useState(false);
  const [localHouseId, setLocalHouseId] = useState("gryffindor");
  const [logoPresetOverride, setLogoPresetOverride] = useState(null);
  const [logoPaused, setLogoPaused] = useState(false);
  const [shaderPresetOverride, setShaderPresetOverride] = useState(null);
  const [glassMode, setGlassMode] = useState("prominent");

  const activeHouseId = controlledHouseId || localHouseId;
  const activeHouse =
    HOGWARTS_HOUSES.find((h) => h.id === activeHouseId) || HOGWARTS_HOUSES[0];

  const shaderPreset = shaderPresetOverride || activeHouse.shaderPreset;
  const logoPreset = logoPresetOverride || activeHouse.logoPreset;

  const handleSelectHouse = (house) => {
    setLocalHouseId(house.id);
    setShaderPresetOverride(null);
    setLogoPresetOverride(null);
    onSelectHouse?.(house);
  };

  return (
    <section className="interactive-studio" aria-labelledby="studio-heading">
      <div className="interactive-studio__header">
        <div className="interactive-studio__intro">
          <p className="studio-kicker">Astronomy Tower · Interactive Instruments</p>
          <h2 id="studio-heading">Castle 3D Instruments &amp; House Attunement</h2>
          <p>
            Select a House to synchronize the Celestial Armillary sphere, heraldic shader crest, sky shader, and Pensieve refraction lens.
          </p>
        </div>

        <div className="house-switcher" role="group" aria-label="Select Hogwarts House">
          {HOGWARTS_HOUSES.map((house) => (
            <button
              key={house.id}
              type="button"
              className="house-pill"
              aria-pressed={activeHouseId === house.id}
              onClick={() => handleSelectHouse(house)}
            >
              <HogwartsHouseCrest houseId={house.id} size={18} />
              <span>{house.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="studio-grid">
        <article className="studio-card studio-card--3d">
          <div className="studio-card__header">
            <h3>Celestial Armillary Sphere</h3>
            <p>React Three Fiber · Drag to tilt · Gem: {activeHouse.name}</p>
          </div>
          <Campus3DScene
            wireframe={wireframe}
            paused={armillaryPaused}
            activeHouse={activeHouseId}
          />
          <div className="studio-controls studio-controls--2" role="group" aria-label="3D armillary controls">
            <button
              type="button"
              className="studio-btn"
              aria-pressed={wireframe}
              onClick={() => setWireframe((prev) => !prev)}
            >
              {wireframe ? "Solid brass" : "Wireframe"}
            </button>
            <button
              type="button"
              className="studio-btn"
              aria-pressed={armillaryPaused}
              onClick={() => setArmillaryPaused((prev) => !prev)}
            >
              {armillaryPaused ? "Resume orbit" : "Pause orbit"}
            </button>
          </div>
        </article>

        <article className="studio-card studio-card--liquid">
          <div className="studio-card__header">
            <h3>Heraldic Liquid Crest</h3>
            <p>GLSL edge-deflection · Shader: {logoPreset}</p>
          </div>
          <div className="liquid-logo-stage">
            <LiquidLogo
              src="/assets/hogwarts-crest.svg"
              alt="Hogwarts School crest rendered with liquid metal shader"
              preset={logoPreset}
              size={184}
              paused={logoPaused}
            />
          </div>
          <div className="studio-controls studio-controls--3" role="group" aria-label="Liquid crest shader presets">
            {Object.keys(LIQUID_LOGO_PRESETS).map((name) => (
              <button
                key={name}
                type="button"
                className="studio-btn"
                aria-pressed={logoPreset === name}
                onClick={() => setLogoPresetOverride(name)}
              >
                {name}
              </button>
            ))}
            <button
              type="button"
              className="studio-btn"
              aria-pressed={logoPaused}
              onClick={() => setLogoPaused((prev) => !prev)}
            >
              {logoPaused ? "Play" : "Pause"}
            </button>
          </div>
        </article>

        <article className="studio-card studio-card--glass">
          <ShaderBackdrop
            preset={shaderPreset}
            tone="dark"
            className="studio-shader-layer"
            label={`Animated ${shaderPreset} shader sky`}
          />
          <div className="studio-glass-overlay">
            <div className="studio-card__header studio-card__header--over-dark">
              <h3>Pensieve Lens &amp; Highland Sky</h3>
              <p>WebGL Twilight Sky + Liquid Glass React</p>
            </div>

            <LiquidGlassCard
              mode={glassMode}
              overLight={false}
              cornerRadius={14}
              padding="14px 18px"
              className="studio-glass-pill"
            >
              <div className="glass-telemetry">
                <strong>{activeHouse.name} · {activeHouse.head}</strong>
                <span>{activeHouse.motto}</span>
              </div>
            </LiquidGlassCard>

            <div className="studio-controls-stack">
              <div className="studio-controls studio-controls--2" role="group" aria-label="Sky shader presets">
                {Object.keys(SHADER_PRESETS).map((name) => (
                  <button
                    key={name}
                    type="button"
                    className="studio-btn studio-btn--on-dark"
                    aria-pressed={shaderPreset === name}
                    onClick={() => setShaderPresetOverride(name)}
                  >
                    {name}
                  </button>
                ))}
              </div>
              <div className="studio-controls studio-controls--4" role="group" aria-label="Liquid glass lens modes">
                {GLASS_MODES.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    className="studio-btn studio-btn--on-dark"
                    aria-pressed={glassMode === mode}
                    onClick={() => setGlassMode(mode)}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HOGWARTS_HOUSES, institution } from "../constants.js";

const FormSubmittingContext = createContext(false);

export function ModuleCard({ title, text, link, label }) {
  return (
    <article className="module-card">
      <h3>{title}</h3>
      <p>{text}</p>
      {link && label && (
        <p className="module-card__action">
          <Link to={link}>{label} <span aria-hidden="true">&rarr;</span></Link>
        </p>
      )}
    </article>
  );
}

export function CharacterCard({
  image,
  alt,
  name,
  role,
  houseId = "gryffindor",
  summary,
}) {
  const house =
    HOGWARTS_HOUSES.find((h) => h.id === houseId) || HOGWARTS_HOUSES[0];

  return (
    <article className="character-card">
      <div className="character-card__media">
        <img
          src={`/assets/campus-photos/${image}`}
          alt={alt}
          width="360"
          height="440"
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="character-card__body">
        <div className="character-card__top">
          <h3>{name}</h3>
          <span className="character-card__crest">{house.name}</span>
        </div>
        <p className="character-card__role">{role}</p>
        <p>{summary}</p>
      </div>
    </article>
  );
}

export function AuthVisual({ image, heading, alt, children }) {
  return (
    <section className="auth-visual" aria-labelledby={`${image}-heading`}>
      <div className="auth-visual__frame">
        <img
          src={`/assets/campus-photos/${image}`}
          alt={alt}
          width="900"
          height="560"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
      </div>
      <div className="auth-visual__content">
        <p className="auth-kicker">{institution}</p>
        <h1 id={`${image}-heading`}>{heading}</h1>
        <p>{children}</p>
      </div>
    </section>
  );
}

export function ApiForm({ type, className = "", onSuccess, successText, resetOnSuccess, children }) {
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setMessage("");
    setSubmitting(true);

    try {
      const payload = Object.fromEntries(new FormData(form).entries());
      if (type === "signup" && payload.password !== payload.confirmPassword) {
        throw new Error("The passwords do not match.");
      }
      const response = await fetch(`/api/${type}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });
      const result = await readApiResponse(response);
      if (!response.ok) {
        throw new Error(result.error || "The request could not be completed.");
      }
      if (successText) {
        setMessage(typeof successText === "function" ? successText(result) : successText);
        setIsError(false);
      }
      if (resetOnSuccess) form.reset();
      onSuccess?.(result, form);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The server could not be reached.");
      setIsError(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className={className} onSubmit={submit} noValidate={false}>
      <FormSubmittingContext.Provider value={submitting}>
        {typeof children === "function" ? children({ submitting }) : children}
        <p className={`form-message${isError ? " form-message--error" : message ? " form-message--success" : ""}`} role="status" aria-live="polite">
          {message}
        </p>
      </FormSubmittingContext.Provider>
    </form>
  );
}

export function ApiFormActions({ submitLabel, resetLabel }) {
  return <SubmitActions submitLabel={submitLabel} resetLabel={resetLabel} />;
}

export function SubmitActions({ submitLabel, resetLabel }) {
  const submitting = useContext(FormSubmittingContext);
  return (
    <p className={submitLabel === "Sign in" || submitLabel === "Create account" ? "auth-actions" : "form-actions"}>
      <button type="submit" disabled={submitting}>{submitting ? "Sending…" : submitLabel}</button>
      {resetLabel && <> <button type="reset" className="btn-secondary">{resetLabel}</button></>}
    </p>
  );
}

export function ValidatedInput({ errorId, ...props }) {
  const [showError, setShowError] = useState(false);
  const inputRef = useRef(null);
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return undefined;
    const reset = () => setShowError(false);
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, []);
  const invalidPattern = inputRef.current?.validity.patternMismatch
    || (inputRef.current?.type === "email" && inputRef.current?.validity.typeMismatch);
  const error = showError && invalidPattern ? props.title : "";

  return (
    <>
      <input
        {...props}
        ref={inputRef}
        aria-describedby={errorId}
        aria-invalid={error ? "true" : undefined}
        onBlur={() => setShowError(true)}
        onInput={() => setShowError(true)}
      />
      <small id={errorId} className="field-error" hidden={!error}>{error}</small>
    </>
  );
}

export function PasswordInput({ id, name, ...props }) {
  const [shown, setShown] = useState(false);
  return (
    <span className="password-field">
      <input id={id} name={name} type={shown ? "text" : "password"} {...props} />
      <button
        className="password-toggle"
        type="button"
        aria-label={`${shown ? "Hide" : "Show"} password`}
        aria-controls={id}
        aria-pressed={shown}
        onClick={() => setShown((value) => !value)}
      >
        {shown ? "Hide" : "Show"}
      </button>
    </span>
  );
}

export async function readApiResponse(response) {
  const contentType = (response.headers.get("content-type") || "").toLowerCase();
  const body = await response.text();
  if (contentType.includes("text/html")) {
    throw new Error(
      "Live accounts and Owl Post storage require the local Python API server (npm run dev). This deployed site is a static preview.",
    );
  }
  if (
    response.status === 405
    || (response.status === 403 && !contentType.includes("application/json"))
  ) {
    throw new Error(
      "Form submissions require the local Python API server at http://127.0.0.1:8765/.",
    );
  }
  if (!contentType.includes("application/json")) {
    throw new Error(`Unexpected response (HTTP ${response.status}). Please retry.`);
  }
  if (!body.trim()) {
    throw new Error(`Empty response (HTTP ${response.status}). Please retry.`);
  }
  return JSON.parse(body);
}

export function SignOutButton({ onError }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const signOut = async () => {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/logout", {
        method: "POST",
        credentials: "same-origin",
      });
      if (!response.ok) throw new Error("We could not sign you out. Please retry.");
      navigate("/login");
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "We could not sign you out. Please retry.";
      setMessage(errorMessage);
      onError?.(errorMessage);
      setBusy(false);
    }
  };
  return (
    <>
      <button type="button" onClick={signOut} disabled={busy}>{busy ? "Signing out…" : "Sign out"}</button>
      {message && <span className="form-message form-message--error" role="status">{message}</span>}
    </>
  );
}

export function EnquiryCard({ enquiry, status, disabled, onStatusChange, onSave }) {
  const topicNames = {
    transfiguration: "Transfiguration",
    charms: "Charms & Spellwork",
    potions: "Potions & Alchemy",
    herbology: "Herbology",
    astronomy: "Astronomy & Arithmancy",
    defense: "Defence Against the Dark Arts",
    other: "General Admissions",
  };
  const date = new Date(`${enquiry.createdAt.replace(" ", "T")}Z`);
  return (
    <article className="enquiry-card">
      <div className="enquiry-card__heading"><h3>{enquiry.name}</h3><a href={`mailto:${enquiry.email}`}>{enquiry.email}</a></div>
      <p className="enquiry-card__meta">{topicNames[enquiry.topic] || "Other"} · {date.toLocaleString()}</p>
      <p className="enquiry-card__message">{enquiry.message}</p>
      <div className="enquiry-card__actions">
        <label>Status
          <select aria-label={`Status for enquiry from ${enquiry.name}`} value={status} onChange={(event) => onStatusChange(event.target.value)}>
            <option value="new">New</option><option value="in-progress">In progress</option><option value="resolved">Resolved</option>
          </select>
        </label>
        <button type="button" onClick={onSave} disabled={disabled}>{disabled ? "Updating…" : "Update status"}</button>
      </div>
    </article>
  );
}

export function GallerySection({ heading, id, photos, children }) {
  return (
    <section className="gallery-section" aria-labelledby={id}>
      <h2 id={id}>{heading}</h2>
      <div className="gallery-grid">
        {photos.map(([image, alt, caption]) => (
          <figure key={image} className="gallery-card">
            <img src={`/assets/campus-photos/${image}`} alt={alt} width="960" height="640" loading="lazy" decoding="async" />
            <figcaption>{caption}</figcaption>
          </figure>
        ))}
      </div>
      {children && <p className="gallery-credit">{children}</p>}
    </section>
  );
}

export function Lead({ heading, image, alt, caption, kicker, children }) {
  const headingId = `${heading.replace(/\W+/g, "-").toLowerCase()}-heading`;

  if (!image) {
    return (
      <section className="page-lead page-lead--text-only" aria-labelledby={headingId}>
        <div className="page-lead__text">
          {kicker && <p className="page-kicker">{kicker}</p>}
          <h1 id={headingId}>{heading}</h1>
          <p>{children}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="page-lead" aria-labelledby={headingId}>
      <div className="page-lead__text">
        {kicker && <p className="page-kicker">{kicker}</p>}
        <h1 id={headingId}>{heading}</h1>
        <p>{children}</p>
      </div>
      <div className="page-lead__visual">
        <Figure image={image} alt={alt} caption={caption} />
      </div>
    </section>
  );
}

export function Figure({ image, alt, caption }) {
  return (
    <figure className="lead-figure-card">
      <img
        src={`/assets/campus-photos/${image}`}
        alt={alt}
        width="720"
        height="450"
        loading="eager"
        fetchPriority="high"
        decoding="async"
      />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { CATEGORIES, getCategory, type CategoryKey } from "./categories";
import { saveReport, type Report } from "./supabase";

interface ReportFormProps {
  latitude: number;
  longitude: number;
  onSaved: (report: Report) => void;
}

const MAX_DESCRIPTION = 400;

export default function ReportForm({ latitude, longitude, onSaved }: ReportFormProps) {
  const [category, setCategory] = useState<CategoryKey>("lighting");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const current = getCategory(category);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || sending) return;

    setSending(true);
    setError(null);
    try {
      const saved = await saveReport({
        title: title.trim(),
        description: description.trim(),
        category,
        latitude,
        longitude,
      });
      onSaved(saved);
    } catch (err) {
      console.error(err);
      setError("Nu am putut trimite problema. Verifică conexiunea și încearcă din nou.");
      setSending(false);
    }
  }

  return (
    <form className="report-form" onSubmit={handleSubmit}>
      <h2 className="report-form__title">Raportează o problemă</h2>
      <p className="report-form__coords">
        {latitude.toFixed(5)}, {longitude.toFixed(5)}
      </p>

      <fieldset className="cat-grid">
        <legend className="sr-only">Tipul problemei</legend>
        {CATEGORIES.map((c) => (
          <button
            type="button"
            key={c.key}
            className={`cat-chip ${c.key === category ? "is-active" : ""}`}
            style={{ "--chip": c.color } as React.CSSProperties}
            aria-pressed={c.key === category}
            onClick={() => setCategory(c.key)}
          >
            <span aria-hidden>{c.emoji}</span>
            {c.label}
          </button>
        ))}
      </fieldset>

      <div className="field">
        <label htmlFor="report-title">Ce problemă întâmpini?</label>
        <input
          id="report-title"
          type="text"
          value={title}
          maxLength={80}
          required
          placeholder={current.titlePlaceholder}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <div className="field">
        <label htmlFor="report-description">Descrie pe scurt</label>
        <textarea
          id="report-description"
          rows={3}
          value={description}
          maxLength={MAX_DESCRIPTION}
          placeholder={current.descriptionPlaceholder}
          onChange={(e) => setDescription(e.target.value)}
        />
        <span className="field__count">
          {description.length}/{MAX_DESCRIPTION}
        </span>
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <button className="btn-primary" type="submit" disabled={sending || !title.trim()}>
        {sending ? "Se trimite…" : "Trimite problema"}
      </button>
    </form>
  );
}

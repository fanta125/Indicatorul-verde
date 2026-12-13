"use client";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  ZoomControl,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { useEffect, useMemo, useRef, useState } from "react";
import { DivIcon, DomEvent } from "leaflet";
import type { LatLng, Marker as LeafletMarker } from "leaflet";
import ReportForm from "./ReportForm";
import { CATEGORIES, getCategory } from "./categories";
import { getReports, type Report } from "./supabase";


function makeIcon(color: string, content: string, draft = false) {
  return new DivIcon({
    className: "pin-wrap",
    html: `<div class="pin ${draft ? "pin--draft" : ""}" style="--pin:${color}"><span>${content}</span></div>`,
    iconSize: [40, 48],
    iconAnchor: [20, 46],
    popupAnchor: [0, -42],
  });
}

const CATEGORY_ICONS = Object.fromEntries(
  CATEGORIES.map((c) => [c.key, makeIcon(c.color, c.emoji)])
);
const DRAFT_ICON = makeIcon("#16a34a", "+", true);

/* ---------- map helpers ---------- */

function ClickHandler({ onPick }: { onPick: (p: LatLng) => void }) {
  useMapEvents({ click: (e) => onPick(e.latlng) });
  return null;
}

function LocateButton() {
  const map = useMap();
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // keep clicks on the button from also being treated as map clicks
    if (ref.current) DomEvent.disableClickPropagation(ref.current);
  }, []);

  return (
    <div className="leaflet-top leaflet-right">
      <div className="leaflet-control">
        <button
          ref={ref}
          className="locate-btn"
          aria-label="Arată-mi locația"
          title="Arată-mi locația"
          onClick={() => map.locate({ setView: true, maxZoom: 17 })}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
            <circle cx="12" cy="12" r="7" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function DraftMarker({
  position,
  onClose,
  onSaved,
}: {
  position: LatLng;
  onClose: (p: LatLng) => void;
  onSaved: (r: Report) => void;
}) {
  const ref = useRef<LeafletMarker>(null);

  useEffect(() => {
    ref.current?.openPopup();
  }, []);

  return (
    <Marker
      ref={ref}
      position={position}
      icon={DRAFT_ICON}
      eventHandlers={{ popupclose: () => onClose(position) }}
    >
      <Popup className="report-popup" minWidth={300} maxWidth={320} autoPanPadding={[24, 24]}>
        <ReportForm latitude={position.lat} longitude={position.lng} onSaved={onSaved} />
      </Popup>
    </Marker>
  );
}

const STATUS_LABEL: Record<Report["status"], string> = {
  pending: "În analiză",
  approved: "Aprobat",
  resolved: "Rezolvat",
};

function SavedMarker({ report }: { report: Report }) {
  const cat = getCategory(report.category);
  return (
    <Marker
      position={[report.latitude, report.longitude]}
      icon={CATEGORY_ICONS[cat.key]}
    >
      <Popup className="report-popup" minWidth={260} maxWidth={300}>
        <article className="report-card">
          <p className="report-card__cat" style={{ color: cat.color }}>
            {cat.emoji} {cat.label}
          </p>
          <h3 className="report-card__title">{report.title}</h3>
          {report.description && <p className="report-card__desc">{report.description}</p>}
          <div className="report-card__meta">
            <span className={`status status--${report.status}`}>{STATUS_LABEL[report.status]}</span>
            <time dateTime={report.created_at}>
              {new Date(report.created_at).toLocaleDateString("ro-RO", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </time>
          </div>
        </article>
      </Popup>
    </Marker>
  );
}


export default function IssueMap() {
  const [reports, setReports] = useState<Report[]>([]);
  const [draft, setDraft] = useState<LatLng | null>(null);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    getReports().then(setReports);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const r of reports) {
      const k = getCategory(r.category).key;
      c[k] = (c[k] ?? 0) + 1;
    }
    return c;
  }, [reports]);

  function toggleCategory(key: string) {
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function handleSaved(report: Report) {
    setReports((prev) => [report, ...prev]);
    setDraft(null);
    setToast("Mulțumim! Problema a fost trimisă.");
  }

  return (
    <div className="map-wrapper">
      <header className="brand-card">
        <h1>Indicatorul verde</h1>
        <p>Atinge harta în locul unde ai observat o problemă.</p>
      </header>

      <nav className="filter-bar" aria-label="Filtrează după tip">
        {CATEGORIES.map((c) => {
          const off = hidden.has(c.key);
          return (
            <button
              key={c.key}
              className={`filter-chip ${off ? "is-off" : ""}`}
              style={{ "--chip": c.color } as React.CSSProperties}
              aria-pressed={!off}
              onClick={() => toggleCategory(c.key)}
            >
              <span className="filter-chip__dot" />
              {c.label}
              {counts[c.key] ? <b>{counts[c.key]}</b> : null}
            </button>
          );
        })}
      </nav>

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}

      <MapContainer
        center={[47.739, 26.6646]}
        zoom={13}
        zoomControl={false}
        scrollWheelZoom
        className="map-container"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={20}
        />
        <ZoomControl position="bottomright" />
        <LocateButton />
        <ClickHandler onPick={setDraft} />

        {reports
          .filter((r) => !hidden.has(getCategory(r.category).key))
          .map((r) => (
            <SavedMarker key={r.id} report={r} />
          ))}

        {draft && (
          <DraftMarker
            key={`${draft.lat},${draft.lng}`}
            position={draft}
            onClose={(p) => setDraft((cur) => (cur === p ? null : cur))}
            onSaved={handleSaved}
          />
        )}
      </MapContainer>
    </div>
  );
}

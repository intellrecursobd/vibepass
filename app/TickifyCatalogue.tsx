"use client";

import { useMemo, useState } from "react";
import rawEvents from "./tickify-events.json";
import currentEvents from "./current-events.json";
import { listingStatus } from "./event-dates.mjs";

type TickifyEvent = {
  id: string;
  title: string;
  category: string;
  status: string;
  date: string;
  endDate?: string;
  dateLabel: string;
  time: string;
  venue: string;
  price: number | null;
  priceLabel: string;
  source: "Tickify";
  sourceUrl: string;
  checkedOn?: string;
};

type StatusKey = "Active" | "All" | "Done" | "Postponed" | "Cancelled";

const refreshedEvents: TickifyEvent[] = currentEvents.filter((event) => event.source === "Tickify").map((event) => ({
  id: `current-${event.id}`, title: event.title, category: event.category, status: "upcoming",
  date: event.date, endDate: event.endDate, dateLabel: new Date(`${event.date}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).replace(/ (\d{4})$/, ", $1"),
  time: event.time, venue: event.venue, price: event.price, priceLabel: `From ৳${event.price}`,
  source: "Tickify", sourceUrl: event.sourceUrl, checkedOn: "27 Nov 2026",
}));
const savedEvents = [...refreshedEvents, ...rawEvents as TickifyEvent[]];
const categories = ["All", ...Array.from(new Set(savedEvents.map((event) => event.category))).sort()];
const statuses: StatusKey[] = ["Active", "All", "Done", "Postponed", "Cancelled"];

function formatPrice(event: TickifyEvent) {
  if (event.price === null) return "Price TBA";
  if (event.price === 0) return "Free";
  return `৳${event.price.toLocaleString("en-BD")}`;
}

function tone(category: string) {
  const value = Array.from(category).reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return `tone-${value % 6}`;
}

export default function TickifyCatalogue({ search, today }: { search: string; today: string }) {
  const [status, setStatus] = useState<StatusKey>("Active");
  const [category, setCategory] = useState("All");
  const [visibleCount, setVisibleCount] = useState(18);
  const events = useMemo(() => savedEvents.map((event) => ({ ...event, status: listingStatus(event.status, event.date, event.endDate, today) })).sort((a, b) => {
    const aActive = ["live", "upcoming"].includes(a.status);
    const bActive = ["live", "upcoming"].includes(b.status);
    return Number(bActive) - Number(aActive) || (aActive ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date));
  }), [today]);
  const statusCounts: Record<StatusKey, number> = {
    Active: events.filter((event) => event.status === "live" || event.status === "upcoming").length,
    All: events.length,
    Done: events.filter((event) => event.status === "done").length,
    Postponed: events.filter((event) => event.status === "postponed").length,
    Cancelled: events.filter((event) => event.status === "cancelled").length,
  };

  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return events.filter((event) => {
      const isActive = event.status === "live" || event.status === "upcoming";
      const statusMatch = status === "All" || (status === "Active" && isActive) || event.status === status.toLowerCase();
      const categoryMatch = category === "All" || event.category === category;
      const searchMatch = !query || `${event.title} ${event.category} ${event.venue}`.toLowerCase().includes(query);
      return statusMatch && categoryMatch && searchMatch;
    });
  }, [category, search, status, events]);

  return (
    <section className="tickify-catalogue" aria-labelledby="tickify-heading">
      <header className="catalogue-head">
        <div>
          <span>LISTINGS & ARCHIVE</span>
          <h2 id="tickify-heading">The Tickify collection.</h2>
          <p>{refreshedEvents.length} listings checked 27 Nov 2026 · {rawEvents.length} earlier records preserved</p>
        </div>
        <a href="https://tickify.live/events" target="_blank" rel="noreferrer">Browse Tickify</a>
      </header>

      <div className="catalogue-controls">
        <div className="catalogue-statuses" aria-label="Event status">
          {statuses.map((item) => (
            <button key={item} className={status === item ? "active" : ""} onClick={() => { setStatus(item); setVisibleCount(18); }}>
              <span>{item}</span><b>{statusCounts[item]}</b>
            </button>
          ))}
        </div>
        <label className="catalogue-select">
          <span>Category</span>
          <select value={category} onChange={(event) => { setCategory(event.target.value); setVisibleCount(18); }}>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
      </div>

      <div className="catalogue-result">
        <span><b>{filteredEvents.length}</b> listings match</span>
        <p>Live and upcoming events appear first by default.</p>
      </div>

      {filteredEvents.length ? (
        <div className="catalogue-grid">
          {filteredEvents.slice(0, visibleCount).map((event) => {
            const [day = "—", month = "", year = ""] = event.dateLabel.replace(",", "").split(" ");
            return (
              <article className="catalogue-card" key={event.id}>
                <div className={`catalogue-art ${tone(event.category)}`}>
                  <span>{event.category}</span><strong>{event.category.charAt(0) || "✦"}</strong><i />
                  <small className={`source-status status-${event.status}`}>{event.status}</small>
                </div>
                <div className="catalogue-date"><b>{day}</b><span>{month}<small>{year}</small></span></div>
                <div className="catalogue-info">
                  <span>FROM TICKIFY</span><h3>{event.title}</h3>
                  <p><b>⌖</b>{event.venue}</p><p><b>◷</b>{event.dateLabel} · {event.time || "Time TBA"}</p>
                </div>
                <div className="catalogue-footer">
                  <div><small>{event.price === 0 ? "ENTRY" : "STARTS FROM"}</small><strong>{formatPrice(event)}</strong></div>
                  <a href={event.sourceUrl} target="_blank" rel="noreferrer">View source</a>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="catalogue-empty"><strong>0</strong><h3>No source listings match.</h3><p>Try another category, status or search.</p></div>
      )}

      {visibleCount < filteredEvents.length && (
        <button className="catalogue-more" onClick={() => setVisibleCount((count) => count + 18)}>
          <span>Load 18 more</span><small>{filteredEvents.length - visibleCount} remaining</small><b>＋</b>
        </button>
      )}
      <p className="catalogue-note">Earlier records were captured on 23 August 2026. Past dates are moved out of Active automatically. Historical prices and unresolved postponements are retained as an archive; check the original event page for current details.</p>
    </section>
  );
}

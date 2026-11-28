"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import TickifyCatalogue from "./TickifyCatalogue";
import currentEvents from "./current-events.json";
import eventNews from "./event-news.json";
import { LAST_CHECKED, dhakaDay, matchesDateFilter } from "./event-dates.mjs";

type TicketTier = { name: string; price: number; note: string };
type EventItem = {
  id: number; title: string; category: string; date: string; month: string;
  dateLabel: string; time: string; venue: string; area: string; price: number;
  status: string; statusTone: "hot" | "new" | "limited"; image: string;
  progress: number; accent: string; description: string; tags: string[]; tiers: TicketTier[];
  endDate: string; fullDate: string; priceLabel?: string; priceNote: string; source: string; sourceUrl: string;
};
type CartItem = { event: EventItem; tier: TicketTier; quantity: number };

const categories = [
  { name: "All", icon: "✦" }, { name: "Music", icon: "♫" },
  { name: "Fashion", icon: "◇" }, { name: "Culture", icon: "◌" },
  { name: "Tech", icon: "⌘" }, { name: "Sports", icon: "◉" },
  { name: "Art", icon: "✧" }, { name: "Talks", icon: "◎" },
  { name: "Pop Culture", icon: "⌁" },
];
const events = currentEvents as EventItem[];

function formatMoney(amount: number) { return `৳${amount.toLocaleString("en-BD")}`; }

function Icon({ name }: { name: "search" | "pin" | "calendar" | "user" | "bag" | "heart" | "arrow" | "close" | "minus" | "plus" }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.4" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M8 3v4M16 3v4M3 10h18" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4.5 21c.6-4.3 3-6.5 7.5-6.5s6.9 2.2 7.5 6.5" /></>,
    bag: <><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.7-7.5 1.1-1.1a5.5 5.5 0 0 0 0-7.8Z" />,
    arrow: <><path d="M5 12h14M14 7l5 5-5 5" /></>, close: <path d="m6 6 12 12M18 6 6 18" />,
    minus: <path d="M5 12h14" />, plus: <path d="M12 5v14M5 12h14" />,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export default function Home() {
  const [today, setToday] = useState(LAST_CHECKED);
  useEffect(() => {
    const refresh = () => setToday(dhakaDay());
    refresh();
    const interval = window.setInterval(refresh, 60000);
    return () => window.clearInterval(interval);
  }, []);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [dateFilter, setDateFilter] = useState("Any date");
  const [favorites, setFavorites] = useState<number[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [selectedTier, setSelectedTier] = useState<TicketTier | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("bKash");
  const [organizerEmail, setOrganizerEmail] = useState("");
  const [organizerSent, setOrganizerSent] = useState(false);

  const upcomingEvents = useMemo(() => events.filter((event) => event.endDate >= today).sort((a, b) => a.date.localeCompare(b.date)), [today]);
  const featuredEvent = upcomingEvents.find((event) => event.id === 101) ?? upcomingEvents[0];
  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return upcomingEvents.filter((event) => {
      const categoryMatch = category === "All" || event.category === category;
      const searchMatch = !query || `${event.title} ${event.venue} ${event.category} ${event.tags.join(" ")}`.toLowerCase().includes(query);
      const dateMatch = matchesDateFilter(event.date, event.endDate, dateFilter, today);
      return categoryMatch && searchMatch && dateMatch;
    });
  }, [category, dateFilter, search, today, upcomingEvents]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.tier.price * item.quantity, 0);

  function openEvent(event: EventItem) { setSelectedEvent(event); setSelectedTier(event.tiers[0] ?? null); setQuantity(1); }
  function addToCart() {
    if (!selectedEvent || !selectedTier) return;
    setCart((current) => {
      const existing = current.findIndex((item) => item.event.id === selectedEvent.id && item.tier.name === selectedTier.name);
      if (existing === -1) return [...current, { event: selectedEvent, tier: selectedTier, quantity }];
      return current.map((item, index) => index === existing ? { ...item, quantity: item.quantity + quantity } : item);
    });
    setSelectedEvent(null); setNotice(`${quantity} ${selectedTier.name} ticket${quantity > 1 ? "s" : ""} added`);
    window.setTimeout(() => setNotice(""), 2600);
  }
  function handleSearch(event: FormEvent) { event.preventDefault(); document.getElementById("events")?.scrollIntoView({ behavior: "smooth" }); }
  function openProfile() {
    setNotice("Profile and ticket history are ready for backend connection");
    window.setTimeout(() => setNotice(""), 2800);
  }
  function beginCheckout() { setCartOpen(false); setOrderComplete(false); setCheckoutOpen(true); }
  function completeCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setOrderComplete(true); setCart([]);
  }

  return (
    <main>
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <div className="ticker" aria-label="Highlights"><div className="ticker-track">
        <span>DHAKA’S NEXT PLANS · CHECKED 27 NOV 2026</span><span>✦ 10 UPCOMING PICKS</span><span>✦ ORIGINAL BOOKING LINKS</span><span>✦ MUSIC · CULTURE · TECH</span>
        <span aria-hidden="true">DHAKA’S NEXT PLANS · CHECKED 27 NOV 2026</span><span aria-hidden="true">✦ 10 UPCOMING PICKS</span>
      </div></div>

      <header className="site-header">
        <a className="brand" href="#top" aria-label="VibePass home">VIBE<span>PASS</span><i>.</i></a>
        <nav className="desktop-nav" aria-label="Main navigation"><a className="active" href="#events">Explore</a><a href="#news">Latest updates</a><a href="#organizers">For organizers</a><a href="#how-it-works">How it works</a></nav>
        <div className="header-actions"><button className="icon-button profile-button" onClick={openProfile} aria-label="Profile"><Icon name="user" /></button><button className="cart-button" onClick={() => setCartOpen(true)} aria-label={`Open cart with ${cartCount} tickets`}><Icon name="bag" /><span>My tickets</span><b>{cartCount}</b></button></div>
      </header>

      <section className="discovery-hero" id="top">
        <div className="hero-copy"><div className="eyebrow"><span /> DHAKA, WHAT’S THE VIBE?</div><h1>Find your next<br /><em>main-character</em> moment.</h1><p>Ten upcoming events worth leaving the group chat for. Music, fashion, art and fresh ideas across Dhaka.</p></div>
        <form className="search-panel" onSubmit={handleSearch}>
          <label className="search-field"><Icon name="search" /><span>Search events</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Try “AWS”, “poetry” or “fashion”" /></label>
          <div className="search-divider" /><button className="location-field" type="button"><Icon name="pin" /><span><small>Location</small>Dhaka, Bangladesh</span></button>
          <button className="search-submit" type="submit" aria-label="Search events"><Icon name="arrow" /></button>
        </form>
        <div className="quick-proof"><span><i>✓</i> Sources checked 27 Nov 2026</span><span><i>↯</i> Original ticket links</span><span><i>◎</i> Times in Bangladesh time</span></div>
      </section>

      {featuredEvent && <section className="featured-strip" aria-label="Featured event">
        <button className="featured-event" onClick={() => openEvent(featuredEvent)}><img src={featuredEvent.image} alt="Original abstract artwork for the featured event" /><span className="featured-shade" /><span className="featured-kicker">Featured pick · {featuredEvent.fullDate}</span><strong>{featuredEvent.title}</strong><span className="featured-meta">{featuredEvent.venue} · DHAKA</span><span className="featured-cta">Explore event</span></button>
        <div className="featured-aside"><span>YOUR NEXT PLANS</span><strong>{String(upcomingEvents.length).padStart(2, "0")}</strong><p>upcoming events.<br />One city, plenty of possibilities.</p><a href="#events">Find your next plan</a></div>
      </section>}

      <section className="events-section" id="events">
        <div className="section-heading"><div><span className="section-number">01</span><h2>10 upcoming. Your move.</h2></div><p>Dates, venues and entry details<br />checked against original sources.</p></div>
        <div className="category-row" role="list" aria-label="Event categories">{categories.map((item) => <button key={item.name} className={category === item.name ? "selected" : ""} onClick={() => setCategory(item.name)}><span>{item.icon}</span>{item.name}</button>)}</div>
        <div className="result-bar"><div className="date-tabs" aria-label="Date filter">{["Any date", "This week", "December"].map((item) => <button key={item} className={dateFilter === item ? "active" : ""} onClick={() => setDateFilter(item)}>{item === "Any date" && <Icon name="calendar" />}{item}</button>)}</div><span>{filteredEvents.length} upcoming events found</span></div>
        {filteredEvents.length ? <div className="event-grid">{filteredEvents.map((event) => (
          <article className="event-card" key={event.id} style={{ "--event-accent": event.accent } as React.CSSProperties}>
            <div className="event-visual"><img src={event.image} alt="" /><div className="event-overlay" /><span className={`status ${event.statusTone}`}>{event.date <= today ? "On today" : event.status}</span><button className={`favorite ${favorites.includes(event.id) ? "saved" : ""}`} aria-label={`${favorites.includes(event.id) ? "Remove" : "Save"} ${event.title}`} onClick={() => setFavorites((current) => current.includes(event.id) ? current.filter((id) => id !== event.id) : [...current, event.id])}><Icon name="heart" /></button></div>
            <div className="event-body"><div className="date-block"><b>{event.dateLabel}</b><span>{event.month}</span></div><div className="event-info"><span className="event-category">{event.category}</span><h3>{event.title}</h3><p><Icon name="pin" /> {event.venue}</p><p><Icon name="calendar" /> {event.fullDate} · {event.time}</p></div></div>
            <div className="event-footer"><div><small>{event.priceLabel === "Check entry" ? "ENTRY DETAILS" : "ENTRY / FROM"}</small><strong>{event.priceLabel ?? formatMoney(event.price)}</strong></div><button onClick={() => openEvent(event)}>View event</button></div><div className="source-credit">Source: {event.source} · Checked 27 Nov 2026</div>
          </article>
        ))}</div> : <div className="empty-state"><span>404</span><h3>That vibe isn’t here yet.</h3><p>Try another search or reset the filters.</p><button onClick={() => { setSearch(""); setCategory("All"); setDateFilter("Any date"); }}>Show everything</button></div>}
        <section className="event-news" id="news" aria-labelledby="news-heading">
          <div className="section-heading"><div><h2 id="news-heading">The latest signal.</h2></div><p>Event updates · 27 November 2026</p></div>
          <div className="news-grid">{eventNews.map((story) => <article className="news-card" key={story.id}><img src={story.image} alt="" loading="lazy" /><div><span>{story.category} · 27 Nov 2026</span><h3>{story.headline}</h3><p>{story.summary}</p><a href={story.sourceUrl} target="_blank" rel="noreferrer">Read original announcement<span className="sr-only"> on {story.source}</span></a><small>Source: {story.source}</small></div></article>)}</div>
        </section>
        <TickifyCatalogue search={search} today={today} />
      </section>

      <section className="trust-line" id="how-it-works"><div><span>01</span><strong>Find the vibe</strong><p>Search the upcoming event picks.</p></div><div><span>02</span><strong>Check the details</strong><p>Compare dates, venues and entry options.</p></div><div><span>03</span><strong>Book with the source</strong><p>Use the original organizer or ticket page.</p></div></section>

      <section className="organizer-zone" id="organizers">
        <div className="organizer-copy"><span className="section-number">02 · FOR ORGANIZERS</span><h2>Make the event.<br /><em>We’ll make it sell.</em></h2><p>Launch branded event pages, manage inventory and track every scan from one beautifully simple command centre.</p>
          <div className="organizer-stats"><div><strong>3.2×</strong><span>faster event launch</span></div><div><strong>Live</strong><span>sales & check-in data</span></div><div><strong>24/7</strong><span>audience access</span></div></div>
        </div>
        <div className="organizer-card"><span>YOUR EVENT STARTS HERE</span><h3>Ready to host something unforgettable?</h3><p>Drop your work email. We’ll open the organizer setup flow.</p>
          {organizerSent ? <div className="organizer-success"><b>✓</b><span><strong>You’re on the list.</strong><small>Organizer onboarding is ready for backend connection.</small></span></div> : <form onSubmit={(e) => { e.preventDefault(); setOrganizerSent(true); }}><label><span>Work email</span><input required type="email" value={organizerEmail} onChange={(e) => setOrganizerEmail(e.target.value)} placeholder="you@brand.com" /></label><button type="submit">Start hosting <Icon name="arrow" /></button></form>}
          <small>No setup fee · Keep full control · Payout-ready</small>
        </div>
      </section>

      <footer className="site-footer"><div><a className="brand" href="#top">VIBE<span>PASS</span><i>.</i></a><p>Bangladesh’s vibrant door to culture, community and unforgettable nights.</p></div><div className="footer-links"><div><strong>Discover</strong><a href="#events">All events</a><a href="#events" onClick={() => setDateFilter("This week")}>This week</a><a href="#news">Latest updates</a></div><div><strong>Host</strong><a href="#organizers">Create an event</a><a href="#organizers">Organizer tools</a><a href="#organizers">Pricing</a></div><div><strong>Help</strong><a href="#how-it-works">How it works</a><a href="#top">Contact</a><a href="#top">Refunds</a></div></div><div className="footer-bottom"><span>© 2026 VibePass. Designed for the next story.</span><span>Dhaka · Bangladesh</span></div></footer>

      {selectedEvent && <div className="modal-shell" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setSelectedEvent(null)}><section className="ticket-modal" role="dialog" aria-modal="true" aria-labelledby="ticket-title">
        <button className="modal-close" onClick={() => setSelectedEvent(null)} aria-label="Close ticket options"><Icon name="close" /></button><div className="modal-image"><img src={selectedEvent.image} alt="" /><span /></div>
        <div className="modal-content"><span className="modal-kicker">{selectedEvent.category} · {selectedEvent.fullDate}</span><h2 id="ticket-title">{selectedEvent.title}</h2><p className="modal-description">{selectedEvent.description}</p><div className="tag-list">{selectedEvent.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
          <dl className="event-detail-list"><div><dt>When</dt><dd>{selectedEvent.fullDate}<br />{selectedEvent.time} · Bangladesh time</dd></div><div><dt>Where</dt><dd>{selectedEvent.venue}</dd></div><div><dt>Entry</dt><dd>{selectedEvent.priceNote}</dd></div></dl>
          <a className="official-booking" href={selectedEvent.sourceUrl} target="_blank" rel="noreferrer">{selectedEvent.priceLabel === "Check entry" ? "View venue announcement" : "Tickets on " + selectedEvent.source}</a>
          <p className="booking-note">Details checked 27 November 2026. Booking and final availability are handled by {selectedEvent.source}.</p>
        </div></section></div>}

      {cartOpen && <div className="drawer-shell" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setCartOpen(false)}><aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <div className="drawer-head"><div><span>YOUR NIGHT, LOADED</span><h2 id="cart-title">Ticket bag <b>{cartCount}</b></h2></div><button onClick={() => setCartOpen(false)} aria-label="Close ticket bag"><Icon name="close" /></button></div>
        {cart.length ? <><div className="cart-list">{cart.map((item, index) => <div className="cart-item" key={`${item.event.id}-${item.tier.name}`}><img src={item.event.image} alt="" /><div><span>{item.event.month} {item.event.dateLabel}</span><strong>{item.event.title}</strong><p>{item.tier.name} × {item.quantity}</p></div><div className="cart-item-price"><strong>{formatMoney(item.tier.price * item.quantity)}</strong><button onClick={() => setCart((current) => current.filter((_, itemIndex) => itemIndex !== index))}>Remove</button></div></div>)}</div><div className="cart-summary"><span>Subtotal</span><strong>{formatMoney(cartTotal)}</strong><small>Payment fees, if any, are shown at checkout.</small><button onClick={beginCheckout}>Continue to checkout <Icon name="arrow" /></button></div></> : <div className="empty-cart"><span>✦</span><h3>Your next story starts here.</h3><p>Add an event to build your night.</p><button onClick={() => setCartOpen(false)}>Explore events</button></div>}
      </aside></div>}

      {checkoutOpen && <div className="modal-shell checkout-shell" role="presentation"><section className="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
        <button className="modal-close" onClick={() => setCheckoutOpen(false)} aria-label="Close checkout"><Icon name="close" /></button>
        {orderComplete ? <div className="order-success"><div className="qr-demo"><span>V</span><i /><b>QR</b></div><span className="success-kicker">DEMO BOOKING CONFIRMED</span><h2>Your next story is officially loading.</h2><p>A sample ticket has been created for this prototype. Connect payments and email delivery to make the flow live.</p><div className="order-code"><span>ORDER ID</span><strong>VBP-8F29-26</strong></div><button onClick={() => { setCheckoutOpen(false); setNotice("Ticket saved to My tickets"); window.setTimeout(() => setNotice(""), 2600); }}>View my pass <Icon name="arrow" /></button></div> : <form onSubmit={completeCheckout}>
          <div className="checkout-main"><span className="modal-kicker">ONE LAST STEP</span><h2 id="checkout-title">Lock in the night.</h2><div className="checkout-fields"><label><span>Full name</span><input required placeholder="Name on the ticket" /></label><label><span>Phone number</span><input required type="tel" placeholder="01XXXXXXXXX" pattern="[0-9+ ]{10,14}" /></label><label className="wide"><span>Email for e-ticket</span><input required type="email" placeholder="you@email.com" /></label></div>
            <div className="payment-title"><strong>Payment method</strong><small>Demo selection</small></div><div className="payment-grid">{["bKash", "Nagad", "Card"].map((method) => <button type="button" key={method} className={paymentMethod === method ? "active" : ""} onClick={() => setPaymentMethod(method)}><span>{method === "bKash" ? "b" : method === "Nagad" ? "n" : "▰"}</span>{method}<i>✓</i></button>)}</div><label className="terms"><input required type="checkbox" /> <span>I agree to the event terms and refund policy.</span></label>
          </div>
          <aside className="checkout-summary"><span>ORDER SUMMARY</span><div className="summary-items">{cart.map((item) => <div key={`${item.event.id}-${item.tier.name}`}><img src={item.event.image} alt="" /><span><strong>{item.event.title}</strong><small>{item.tier.name} × {item.quantity}</small></span><b>{formatMoney(item.tier.price * item.quantity)}</b></div>)}</div><div className="summary-total"><span>Total</span><strong>{formatMoney(cartTotal)}</strong></div><button type="submit"><span>Complete demo order</span><strong>{formatMoney(cartTotal)}</strong></button><small>🔒 Secure checkout interface · No real charge</small></aside>
        </form>}
      </section></div>}

      {notice && <div className="toast" role="status"><span>✓</span>{notice}<button onClick={() => setCartOpen(true)}>View bag</button></div>}
      <nav className="mobile-nav" aria-label="Mobile navigation"><a className="active" href="#events"><Icon name="search" /><span>Explore</span></a><a href="#organizers"><Icon name="calendar" /><span>Create</span></a><button onClick={() => setCartOpen(true)}><Icon name="bag" /><span>Tickets</span>{cartCount > 0 && <b>{cartCount}</b>}</button><button onClick={openProfile}><Icon name="user" /><span>Profile</span></button></nav>
    </main>
  );
}

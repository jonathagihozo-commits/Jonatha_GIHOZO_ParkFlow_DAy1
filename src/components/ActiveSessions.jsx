import { useEffect, useState } from 'react';
import { downloadCsv } from '../utils/csv';

function getEntryDate(session) {
  if (session.enteredAt) {
    const date = new Date(session.enteredAt);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const match = session.entryTime?.match(
    /^(\d{4})-(\d{2})-(\d{2}) (\d{1,2}):(\d{2})\s*(AM|PM)$/i
  );
  if (!match) return null;

  const [, year, month, day, rawHour, minute, meridiem] = match;
  let hour = Number(rawHour) % 12;
  if (meridiem.toUpperCase() === 'PM') hour += 12;
  const date = new Date(Number(year), Number(month) - 1, Number(day), hour, Number(minute));
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDuration(session, now) {
  const entryDate = getEntryDate(session);
  if (!entryDate) return 'Time unavailable';

  const elapsedMinutes = Math.floor((now - entryDate.getTime()) / 60000);
  if (elapsedMinutes < 0) return 'Not started';
  if (elapsedMinutes < 1) return 'Just now';

  const hours = Math.floor(elapsedMinutes / 60);
  const minutes = elapsedMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export default function ActiveSessions({ sessions }) {
  const [query, setQuery] = useState('');
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const intervalId = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(intervalId);
  }, []);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = sessions.filter(
    (session) =>
      session.plate.toLowerCase().includes(normalizedQuery) ||
      session.ticket.toLowerCase().includes(normalizedQuery)
  );

  const handleExportCSV = () => {
    const headers = ['Ticket', 'Plate', 'Vehicle Type', 'Lot', 'Slot', 'Entry Time', 'Status'];
    const rows = filtered.map((session) => [
      session.ticket,
      session.plate,
      session.type,
      session.lot,
      session.slot,
      session.entryTime,
      session.status,
    ]);
    const date = new Date().toISOString().slice(0, 10);
    downloadCsv(`ParkFlow_Active_Sessions_${date}.csv`, headers, rows);
  };

  return (
    <section className="card active-sessions">
      <div className="active-sessions-header">
        <div>
          <h3>Active Parking Sessions</h3>
          <p className="active-sessions-count">{filtered.length} active</p>
        </div>
        <div className="active-sessions-actions">
          <label className="sr-only" htmlFor="active-session-search">
            Search by vehicle plate or ticket
          </label>
          <input
            id="active-session-search"
            className="input active-session-search"
            type="search"
            placeholder="Search plate or ticket..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button
            className="btn active-sessions-export"
            type="button"
            onClick={handleExportCSV}
            disabled={filtered.length === 0}
          >
            Export CSV
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="active-sessions-empty" role="status">
          No active parking sessions match &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <div className="active-session-list">
          {filtered.map((session) => (
            <article className="active-session-item" key={session.ticket}>
              {session.photo ? (
                <img
                  className="active-session-photo"
                  src={session.photo}
                  alt={`Vehicle ${session.plate}`}
                />
              ) : (
                <div className="active-session-photo active-session-photo-empty" aria-label="No vehicle photo">
                  No photo
                </div>
              )}
              <div className="active-session-content">
                <div className="active-session-title">
                  <div>
                    <p className="active-session-ticket">{session.ticket}</p>
                    <h4>{session.plate}</h4>
                  </div>
                  <span className="active-session-status">{session.status}</span>
                </div>
                <dl className="active-session-details">
                  <div>
                    <dt>Slot</dt>
                    <dd>{session.slot}</dd>
                  </div>
                  <div>
                    <dt>Vehicle</dt>
                    <dd>{session.type}</dd>
                  </div>
                  <div>
                    <dt>Entry time</dt>
                    <dd>{session.entryTime}</dd>
                  </div>
                  <div>
                    <dt>Duration</dt>
                    <dd>{formatDuration(session, now)}</dd>
                  </div>
                </dl>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

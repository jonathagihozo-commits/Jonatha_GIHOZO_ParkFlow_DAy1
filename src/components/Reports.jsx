import { useState } from 'react';
import { downloadCsv } from '../utils/csv';

export default function Reports({ sessions, slots }) {
  const [dateFilter, setDateFilter] = useState('2026-12-16');
  const [lotFilter, setLotFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const totalSpaces = slots.length;
  const availableSpaces = slots.filter((s) => s.status === 'AVAILABLE').length;
  const occupiedSpaces = totalSpaces - availableSpaces;
  const occupancyPercent = Math.round((occupiedSpaces / totalSpaces) * 100);

  const filteredRecords = sessions.filter((item) => {
    const matchesLot = lotFilter === 'ALL' || item.lot === lotFilter;
    const matchesDate = !dateFilter || item.entryTime.startsWith(dateFilter);
    const matchesSearch = item.plate.toLowerCase().includes(search.toLowerCase());
    return matchesLot && matchesDate && matchesSearch;
  });

  const handleExportCSV = () => {
    const headers = ['Ticket', 'Plate', 'Vehicle Type', 'Lot', 'Slot', 'Entry Time', 'Status'];
    const rows = filteredRecords.map((record) => [
      record.ticket,
      record.plate,
      record.type,
      record.lot,
      record.slot,
      record.entryTime,
      record.status,
    ]);
    downloadCsv(`ParkFlow_Operations_Report_${dateFilter || 'all'}.csv`, headers, rows);
  };

  return (
    <div>
      <div className="kpi-grid">
        <div className="kpi">
          <small><strong>TOTAL SESSIONS</strong></small>
          <h2>{sessions.length}</h2>
        </div>
        <div className="kpi">
          <small><strong>ACTIVE SESSIONS</strong></small>
          <h2>{sessions.filter((s) => s.status === 'ACTIVE').length}</h2>
        </div>
        <div className="kpi green">
          <small><strong>AVAILABLE SPACES</strong></small>
          <h2>{availableSpaces}</h2>
        </div>
        <div className="kpi red">
          <small><strong>OCCUPIED ({occupancyPercent}%)</strong></small>
          <h2>{occupiedSpaces}</h2>
        </div>
      </div>

      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <h3>Parking Operations Report</h3>
          <button className="btn" onClick={handleExportCSV}>
            Export CSV
          </button>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
          <input
            className="input"
            style={{ maxWidth: 180 }}
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />
          <select
            className="input"
            style={{ maxWidth: 170 }}
            value={lotFilter}
            onChange={(e) => setLotFilter(e.target.value)}
          >
            <option value="ALL">All Parking Lots</option>
            <option value="Lot A">Lot A</option>
            <option value="Lot B">Lot B</option>
          </select>
          <input
            className="input"
            style={{ maxWidth: 240 }}
            placeholder="Search plate number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {filteredRecords.length === 0 ? (
          <p style={{ padding: '24px 0', color: '#64748b', textAlign: 'center' }}>
            No report records match the selected date, lot, or search filters.
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Ticket</th>
                  <th>Plate</th>
                  <th>Type</th>
                  <th>Lot / Slot</th>
                  <th>Entry Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((r) => (
                  <tr key={r.ticket}>
                    <td><strong>{r.ticket}</strong></td>
                    <td>{r.plate}</td>
                    <td>{r.type}</td>
                    <td>{r.lot} — {r.slot}</td>
                    <td>{r.entryTime}</td>
                    <td>{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

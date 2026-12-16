import { useState } from 'react';

export default function Dashboard({ slots, activeSessionsCount, onSelectAvailableSlot }) {
  const [filter, setFilter] = useState('ALL');

  const total = slots.length;
  const available = slots.filter((s) => s.status === 'AVAILABLE').length;
  const occupied = total - available;

  const filteredSlots = slots.filter((s) => (filter === 'ALL' ? true : s.status === filter));

  return (
    <div>
      <div className="kpi-grid">
        <div className="kpi">
          <small><strong>TOTAL PARKING SPACES</strong></small>
          <h2>{total}</h2>
        </div>
        <div className="kpi green">
          <small><strong>AVAILABLE SLOTS</strong></small>
          <h2>{available}</h2>
        </div>
        <div className="kpi red">
          <small><strong>OCCUPIED SLOTS</strong></small>
          <h2>{occupied}</h2>
        </div>
        <div className="kpi">
          <small><strong>ACTIVE SESSIONS</strong></small>
          <h2>{activeSessionsCount}</h2>
        </div>
      </div>

      <div className="card" id="parking-slots">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 16,
          }}
        >
          <div>
            <h3>Parking Slot Grid (Lot A)</h3>
            <small style={{ color: '#64748b' }}>
              Click any green AVAILABLE slot to register a vehicle. Red OCCUPIED slots cannot be selected.
            </small>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {['ALL', 'AVAILABLE', 'OCCUPIED'].map((status) => (
              <button
                key={status}
                className={filter === status ? 'btn' : 'btn-outline'}
                onClick={() => setFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="slot-grid">
          {filteredSlots.map((slot) => (
            <div
              key={slot.id}
              className={`slot ${slot.status}`}
              aria-disabled={slot.status === 'OCCUPIED'}
              onClick={() => {
                if (slot.status === 'AVAILABLE') {
                  onSelectAvailableSlot(slot.id);
                }
              }}
            >
              <strong style={{ fontSize: 16 }}>{slot.id}</strong>
              <div style={{ fontSize: 12, marginTop: 4 }}>
                {slot.status === 'OCCUPIED' ? slot.plate : slot.type}
              </div>
              <span className="badge">{slot.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';

export default function VehicleEntry({ slots, sessions, preselectedSlot, onRegisterSuccess }) {
  const availableSlots = slots.filter((s) => s.status === 'AVAILABLE');
  const [plate, setPlate] = useState('');
  const [vehicleType, setVehicleType] = useState('Car');
  const [phone, setPhone] = useState('');
  const [slotId, setSlotId] = useState(preselectedSlot || (availableSlots[0]?.id ?? ''));
  const [photoPreview, setPhotoPreview] = useState(null);
  const [error, setError] = useState('');
  const [issuedTicket, setIssuedTicket] = useState(null);

  useEffect(() => {
    if (preselectedSlot && availableSlots.some((s) => s.id === preselectedSlot)) {
      setSlotId(preselectedSlot);
    } else if (availableSlots.length > 0 && !availableSlots.some((s) => s.id === slotId)) {
      setSlotId(availableSlots[0].id);
    }
  }, [preselectedSlot, slots]);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formattedPlate = plate.trim().toUpperCase();

    if (!formattedPlate) {
      setError('Vehicle registration number is required.');
      return;
    }

    const isDuplicate = sessions.some(
      (s) => s.status === 'ACTIVE' && s.plate.toUpperCase() === formattedPlate
    );
    if (isDuplicate) {
      setError(`Duplicate vehicle prevented: ${formattedPlate} is already parked in an active session.`);
      return;
    }

    const chosenSlot = slots.find((s) => s.id === slotId);
    if (!chosenSlot || chosenSlot.status === 'OCCUPIED') {
      setError('Selected slot is OCCUPIED. Please select an AVAILABLE parking slot.');
      return;
    }

    const enteredAt = new Date();
    const ticket = {
      ticket: `PK-${109 + sessions.length}`,
      plate: formattedPlate,
      type: vehicleType,
      phone: phone.trim() || 'N/A',
      slot: slotId,
      photo: photoPreview,
      enteredAt: enteredAt.toISOString(),
      entryTime: `${enteredAt.getFullYear()}-${String(enteredAt.getMonth() + 1).padStart(2, '0')}-${String(
        enteredAt.getDate()
      ).padStart(2, '0')} ${enteredAt.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })}`,
      status: 'ACTIVE',
      lot: 'Lot A',
    };

    setError('');
    setIssuedTicket(ticket);
    onRegisterSuccess(ticket);
    setPlate('');
    setPhone('');
    setPhotoPreview(null);
  };

  return (
    <div className="card" style={{ maxWidth: 540, margin: '0 auto' }}>
      <h3 style={{ marginBottom: 14 }}>Register Vehicle Entry</h3>

      {error && (
        <div className="error-box" role="alert">
          {error}
        </div>
      )}

      {issuedTicket && (
        <div className="success-box">
          <strong>Entry Ticket Generated: {issuedTicket.ticket}</strong>
          <div>
            Plate: <strong>{issuedTicket.plate}</strong> • Assigned Slot:{' '}
            <strong>{issuedTicket.slot}</strong>
          </div>
          <small>Entry Time: {issuedTicket.entryTime}</small>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <label className="label" htmlFor="plate">
          Vehicle Registration Number *
        </label>
        <input
          id="plate"
          className="input"
          placeholder="e.g. RAD 618 G"
          value={plate}
          onChange={(e) => setPlate(e.target.value)}
        />

        <label className="label" htmlFor="vType">
          Vehicle Type *
        </label>
        <select
          id="vType"
          className="input"
          value={vehicleType}
          onChange={(e) => setVehicleType(e.target.value)}
        >
          <option value="Car">Car</option>
          <option value="Motorcycle">Motorcycle</option>
          <option value="VIP">VIP / Van</option>
        </select>

        <label className="label" htmlFor="phone">
          Customer Phone Number (Optional)
        </label>
        <input
          id="phone"
          className="input"
          placeholder="+250 788 000 000"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <label className="label" htmlFor="slotSelect">
          Available Parking Slot *
        </label>
        <select
          id="slotSelect"
          className="input"
          value={slotId}
          onChange={(e) => setSlotId(e.target.value)}
        >
          {availableSlots.length === 0 ? (
            <option value="">No Available Slots</option>
          ) : (
            availableSlots.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id} — {s.type} (AVAILABLE)
              </option>
            ))
          )}
        </select>

        <label className="label" htmlFor="photoInput">
          Vehicle Entry Photo
        </label>
        <input
          id="photoInput"
          className="input"
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handlePhotoChange}
        />

        {photoPreview && (
          <div style={{ marginBottom: 14 }}>
            <img
              src={photoPreview}
              alt="Vehicle entry preview"
              style={{
                width: '100%',
                maxHeight: 180,
                objectFit: 'cover',
                borderRadius: 10,
                border: '1px solid #cbd5e1',
              }}
            />
            <button
              type="button"
              className="btn-outline"
              style={{ marginTop: 8 }}
              onClick={() => setPhotoPreview(null)}
            >
              Remove Photo
            </button>
          </div>
        )}

        <button className="btn" type="submit" style={{ width: '100%' }}>
          Register Vehicle
        </button>
      </form>
    </div>
  );
}

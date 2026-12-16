import { useState } from 'react';

export default function Login({ onLogin }) {
  const [identifier, setIdentifier] = useState('eric.mugisha@parkflow.rw');
  const [password, setPassword] = useState('ParkFlow123');
  const [role, setRole] = useState('Attendant');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError('Email address or phone number is required.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    onLogin({ name: 'Eric Mugisha', identifier, role });
  };

  return (
    <div className="container" style={{ maxWidth: 420, marginTop: 60 }}>
      <div className="card">
        <div className="brand" style={{ marginBottom: 6 }}>
          <span className="brand-badge">P</span>
          <span>ParkFlow</span>
        </div>
        <p style={{ color: '#64748b', marginBottom: 18 }}>
          Digital Parking Management Platform
        </p>

        {error && (
          <div className="error-box" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label className="label" htmlFor="identifier">
            Email or Phone Number
          </label>
          <input
            id="identifier"
            className="input"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="e.g. eric@parkflow.rw or +250788000000"
          />

          <label className="label" htmlFor="role">
            Role Simulation
          </label>
          <select
            id="role"
            className="input"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="Attendant">Attendant</option>
            <option value="Manager">Manager</option>
            <option value="Owner">Owner</option>
            <option value="Cashier">Cashier</option>
          </select>

          <label className="label" htmlFor="password">
            Password
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              id="password"
              className="input"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="btn-outline"
              style={{ height: 45 }}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          <button className="btn" type="submit" style={{ width: '100%' }}>
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}

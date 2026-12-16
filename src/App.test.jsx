import { render, screen, fireEvent, within } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import App from './App';
import ActiveSessions from './components/ActiveSessions';
import Navbar from './components/Navbar';

describe('ParkFlow Frontend Automated Tests', () => {
  it('displays validation error when password is too short', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: '123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));
    expect(screen.getByRole('alert').textContent).toMatch(/at least 6 characters/i);
  });

  it('logs in and registers a new vehicle while updating slot availability', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));
    expect(screen.getByText(/TOTAL PARKING SPACES/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /\+ Vehicle Entry/i }));
    fireEvent.change(screen.getByLabelText(/Vehicle Registration Number/i), {
      target: { value: 'RAD 999 Z' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Register Vehicle/i }));

    expect(screen.getByText(/Entry Ticket Generated/i)).toBeTruthy();
  });

  it('shows searchable session cards with live duration and optional photos', () => {
    const sessions = [
      {
        ticket: 'PK-001',
        plate: 'RAB 123',
        type: 'Car',
        slot: 'A01',
        entryTime: '2026-01-02 08:00 AM',
        enteredAt: new Date(Date.now() - 65 * 60 * 1000).toISOString(),
        status: 'ACTIVE',
        photo: 'https://example.test/vehicle.jpg',
      },
      {
        ticket: 'PK-002',
        plate: 'RAB 456',
        type: 'Motorcycle',
        slot: 'M01',
        entryTime: '2026-01-02 08:30 AM',
        status: 'ACTIVE',
      },
    ];

    render(<ActiveSessions sessions={sessions} />);

    expect(screen.getByText('1h 5m')).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Vehicle RAB 123' })).toBeTruthy();
    expect(screen.getByLabelText('No vehicle photo')).toBeTruthy();
    fireEvent.change(screen.getByRole('searchbox', { name: /Search by vehicle plate or ticket/i }), {
      target: { value: 'rab 123' },
    });

    expect(screen.getByText('1 active')).toBeTruthy();
    expect(screen.queryByText('RAB 456')).toBeNull();
  });

  it('provides mobile navigation to the slots view and respects entry permissions', () => {
    const setActiveTab = vi.fn();
    render(
      <Navbar
        user={{ name: 'Attendant', role: 'Attendant' }}
        activeTab="dashboard"
        setActiveTab={setActiveTab}
        sessionCount={3}
        onLogout={vi.fn()}
      />
    );

    const mobileNav = within(screen.getByRole('navigation', { name: 'Mobile navigation' }));
    fireEvent.click(mobileNav.getByRole('button', { name: 'Slots' }));
    expect(setActiveTab).toHaveBeenCalledWith('slots');
    expect(mobileNav.getByRole('button', { name: /Sessions 3/i })).toBeTruthy();

    const { unmount } = render(
      <Navbar
        user={{ name: 'Cashier', role: 'Cashier' }}
        activeTab="reports"
        setActiveTab={setActiveTab}
        sessionCount={0}
        onLogout={vi.fn()}
      />
    );
    const cashierNav = within(screen.getAllByRole('navigation', { name: 'Mobile navigation' })[1]);
    expect(cashierNav.getByRole('button', { name: '+ Entry' }).disabled).toBe(true);
    unmount();
  });

  it('exports the filtered sessions as escaped CSV', async () => {
    const createObjectURL = vi.fn(() => 'blob:parkflow-csv');
    const revokeObjectURL = vi.fn();
    const createObjectURLDescriptor = Object.getOwnPropertyDescriptor(URL, 'createObjectURL');
    const revokeObjectURLDescriptor = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL');
    let downloadName;
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: createObjectURL });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revokeObjectURL });
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function () {
        downloadName = this.download;
      });

    try {
      render(
        <ActiveSessions
          sessions={[
            {
              ticket: 'PK-001',
              plate: 'RAB, "123"',
              type: 'Car',
              slot: 'A01',
              lot: 'Lot A',
              entryTime: '2026-12-16 08:00 AM',
              status: 'ACTIVE',
            },
            {
              ticket: 'PK-002',
              plate: 'RAB 456',
              type: 'Motorcycle',
              slot: 'M01',
              lot: 'Lot B',
              entryTime: '2026-12-16 08:30 AM',
              status: 'ACTIVE',
            },
          ]}
        />
      );
      fireEvent.change(screen.getByRole('searchbox', { name: /Search by vehicle plate or ticket/i }), {
        target: { value: 'PK-001' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Export CSV' }));

      expect(downloadName).toBe(`ParkFlow_Active_Sessions_${new Date().toISOString().slice(0, 10)}.csv`);
      const reader = new FileReader();
      const csv = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsText(createObjectURL.mock.calls[0][0]);
      });
      expect(csv).toContain('"Ticket","Plate","Vehicle Type","Lot","Slot","Entry Time","Status"');
      expect(csv).toContain('"PK-001","RAB, ""123""","Car","Lot A","A01","2026-12-16 08:00 AM","ACTIVE"');
      expect(csv).not.toContain('PK-002');
      expect(createObjectURL).toHaveBeenCalledOnce();
      await new Promise((resolve) => window.setTimeout(resolve, 0));
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:parkflow-csv');
    } finally {
      click.mockRestore();
      if (createObjectURLDescriptor) {
        Object.defineProperty(URL, 'createObjectURL', createObjectURLDescriptor);
      } else {
        delete URL.createObjectURL;
      }
      if (revokeObjectURLDescriptor) {
        Object.defineProperty(URL, 'revokeObjectURL', revokeObjectURLDescriptor);
      } else {
        delete URL.revokeObjectURL;
      }
    }
  });
});

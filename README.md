PARKFLOW — DIGITAL PARKING MANAGEMENT PLATFORM (FRONTEND)
================================================================

A responsive React + Vite frontend implementation of the ParkFlow UI/UX design system for digital parking operations.

FEATURES IMPLEMENTED
--------------------
- Role-Aware Authentication: Simulated login supporting Attendant, Manager, Owner, and Cashier roles with validation and show/hide password toggle.
- Attendant Dashboard & Slot Grid: Live summary cards (Total, Available, Occupied, Active Sessions), 12 color-coded parking slots, and status filters (ALL, AVAILABLE, OCCUPIED).
- Vehicle Entry Registration: Form validation, duplicate active plate prevention, occupied-slot protection, camera/file photo preview, and instant ticket generation.
- Active Parking Sessions: Real-time searchable table of parked vehicles.
- Operations Reports & CSV Export: Filterable by date, parking lot, and plate number with one-click CSV download.
- PWA & CI/CD Ready: Includes manifest.json, Vitest automated tests, and GitHub Actions workflow.

RUN LOCALLY
-----------
1. npm install
2. npm run dev

RUN TESTS & PRODUCTION BUILD
----------------------------
1. npm test
2. npm run build

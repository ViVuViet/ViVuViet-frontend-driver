# Driver Portal Testing Plan (ViVuViet-frontend-driver)

## 1. Objectives & Scope
Verify client utilities, RBAC & JWT session management, data normalizers matching Backend contracts (`/me/driver/*`), schedule calculations, custom hooks, and interactive cockpit UI components across the Next.js 16 Driver Portal.

## 2. Test Stack
- **Test Runner:** Vitest v3.2 (`jsdom` environment, `globals: true`, `@vitejs/plugin-react`, `vite-tsconfig-paths`)
- **UI & Hook Testing:** `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`
- **Coverage:** `@vitest/coverage-v8`
- **Type Check:** `npx next typegen && npx tsc --noEmit`

## 3. Automated Test Suites (25 Files / 61 Cases)
| Layer | Coverage Target | Suites |
|---|---|---|
| **Utilities (`src/utils`)** | Time/money/expiry formatters, route splitting, safe localStorage wrapper | 3 (`format`, `route`, `storage`) |
| **Auth & Session (`src/lib/auth`, `src/global-states`)** | Safe redirect guards, RBAC aliases & path permissions, JWT claims & expiry, Zustand session store | 5 (`paths`, `permissions`, `token`, `session`, `session-store`) |
| **Driver Normalizers & Schedule (`src/lib/driver`, `app/(driver)/_utils`)** | Trip list/detail mapping, operate cash & boarding progress, vehicle & document mapping, weekly calendar grid | 4 (`trips`, `operate`, `vehicle`, `schedule`) |
| **API & Error Layer (`src/api/driver`)** | `DriverApiError` normalization, `listTripsAPI` hydration & error tolerance, `acceptTripAPI` | 2 (`errors`, `trips-api`) |
| **Hooks & UI Components** | `useLogin`, `LoginForm`, `RequireSession`, `LogoutButton`, `TripCard`, `RejectTripModal`, `VehicleInfo`, `VehicleDocuments`, `VehicleTrips`, `IncidentModal`, `AssignmentPanel` | 11 |

## 4. Verification Commands
```bash
npm run test
npx next typegen && npx tsc --noEmit
```

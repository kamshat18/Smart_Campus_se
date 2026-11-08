# Smart Campus Room Availability Checker (Assignment #04)

React + TypeScript + Vite. Fictional in-memory data only: no login, payments, live APIs or database.

## Setup
```bash
git clone https://github.com/kamshat18/Smart_Campus_se
cd Smart_Campus_se
npm install
```
Node.js 22+ is required for the `node:test` run.

## Run
```bash
npm run dev          # start the app
npm run build        # production build
```

## Test
```bash
npm run test:node    # 19 acceptance tests (AC1-AC6, F1-F5, integration), node:test
npx vitest run       # existing Vitest suite (43 tests)
```
Expected result of `npm run test:node`: tests 19, suites 12, pass 19, fail 0.

## Features
- Catalog of 4 fictional rooms (id, name, capacity, equipment, blocked status, own bookings)
- Filters: capacity >= attendees (F1), ALL selected equipment (F2), blocked room never available (F3), empty state (F4), room switch refreshes result (F5)
- Preserved rules AC1-AC6: valid time, 120-minute maximum, blocked room, overlap rules (touching allowed), immutable booking data, clear responsive feedback

## Structure (after refactoring)
UI components (RoomPicker, Timeline, booking form, shared card) / domain modules (rules, validation, availability, filters, time-range helper) / data (rooms.ts) / tests (Vitest + tests/acceptance.test.mjs with tests/loader resolver).

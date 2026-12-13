# Test report

Generated on 2026-12-13 by running the suites exactly as CI does.

| Suite | Command | Result |
|---|---|---|
| Backend (Jest + Supertest) | `cd backend && npm run test:coverage` | see below |
| Frontend (Vitest + Testing Library) | `cd frontend && npm run test:coverage` | see below |

## Backend

```
Statements   : 99.51% ( 412/414 )
Branches     : 96.92% ( 126/130 )
Functions    : 100% ( 108/108 )
Lines        : 99.47% ( 377/379 )
Test Suites: 11 passed, 11 total
Tests:       134 passed, 134 total
```

<details><summary>Every backend test and the coverage table</summary>

```
-----------------------|---------|----------|---------|---------|-------------------
File                   | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-----------------------|---------|----------|---------|---------|-------------------
All files              |   99.51 |    96.92 |     100 |   99.47 |                   
 src                   |     100 |     90.9 |     100 |     100 |                   
  app.ts               |     100 |      100 |     100 |     100 |                   
  config.ts            |     100 |    90.47 |     100 |     100 | 13,28             
  errors.ts            |     100 |      100 |     100 |     100 |                   
 src/auth              |     100 |      100 |     100 |     100 |                   
  passwordHasher.ts    |     100 |      100 |     100 |     100 |                   
  tokenService.ts      |     100 |      100 |     100 |     100 |                   
 src/db                |    87.5 |       50 |     100 |    87.5 |                   
  database.ts          |   84.61 |       50 |     100 |   84.61 | 54,59             
  transactor.ts        |     100 |      100 |     100 |     100 |                   
 src/domain            |     100 |      100 |     100 |     100 |                   
  money.ts             |     100 |      100 |     100 |     100 |                   
  user.ts              |     100 |      100 |     100 |     100 |                   
 src/middleware        |     100 |      100 |     100 |     100 |                   
  authenticate.ts      |     100 |      100 |     100 |     100 |                   
  errorHandler.ts      |     100 |      100 |     100 |     100 |                   
 src/repositories      |     100 |      100 |     100 |     100 |                   
  bookingRepository.ts |     100 |      100 |     100 |     100 |                   
  eventRepository.ts   |     100 |      100 |     100 |     100 |                   
  userRepository.ts    |     100 |      100 |     100 |     100 |                   
 src/routes            |     100 |      100 |     100 |     100 |                   
  authRoutes.ts        |     100 |      100 |     100 |     100 |                   
  bookingRoutes.ts     |     100 |      100 |     100 |     100 |                   
  eventRoutes.ts       |     100 |      100 |     100 |     100 |                   
 src/seed              |     100 |      100 |     100 |     100 |                   
  seedDemoData.ts      |     100 |      100 |     100 |     100 |                   
 src/services          |     100 |      100 |     100 |     100 |                   
  authService.ts       |     100 |      100 |     100 |     100 |                   
  bookingService.ts    |     100 |      100 |     100 |     100 |                   
  eventService.ts      |     100 |      100 |     100 |     100 |                   
 src/validation        |     100 |      100 |     100 |     100 |                   
  authSchemas.ts       |     100 |      100 |     100 |     100 |                   
  eventSchemas.ts      |     100 |      100 |     100 |     100 |                   
  validate.ts          |     100 |      100 |     100 |     100 |                   
-----------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 99.51% ( 412/414 )
Branches     : 96.92% ( 126/130 )
Functions    : 100% ( 108/108 )
Lines        : 99.47% ( 377/379 )
================================================================================
Test Suites: 11 passed, 11 total
Tests:       134 passed, 134 total
Snapshots:   0 total
Time:        6.51 s, estimated 9 s
Ran all test suites.
```
</details>

## Frontend

```
 Test Files  14 passed (14)
      Tests  76 passed (76)
Statements   : 91.93% ( 342/372 )
Branches     : 90.58% ( 202/223 )
Functions    : 82.51% ( 118/143 )
Lines        : 93.51% ( 303/324 )
```

<details><summary>Every frontend test and the coverage table</summary>

```
RUN  v5.1.2 /home/claude/event-ticket-booking/frontend
      Coverage enabled with v8

 ✓ src/pages/EventsPage.test.tsx > EventsPage > lists upcoming events with a count 87ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > searches by name once the user pauses typing 355ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > filters by category and by price range 710ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > shows an empty state with a way to clear filters 668ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > books the chosen number of tickets and refreshes the list 63ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > keeps the dialog open and explains why a booking failed 38ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > offers a retry when events cannot be loaded 18ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > lists events with their code and remaining seats 51ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > creates an event from the form, sending normalised values to the API 360ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > shows the server's message when the event code is already used 231ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > edits an event, prefilled with its current details 90ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > adds seats to an event 47ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > deletes an event only after confirmation 31ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > explains why an event with bookings cannot be deleted 31ms
 ✓ src/pages/RegisterPage.test.tsx > RegisterPage > creates the account and lands on the events page 225ms
 ✓ src/pages/RegisterPage.test.tsx > RegisterPage > lists the server's validation problems 134ms
 ✓ src/pages/RegisterPage.test.tsx > RegisterPage > explains when the email is already registered 162ms
 ✓ src/pages/LoginPage.test.tsx > LoginPage > signs in with the entered credentials and goes to the events page 199ms
 ✓ src/pages/LoginPage.test.tsx > LoginPage > shows the server's reason when sign-in fails 104ms
 ✓ src/pages/LoginPage.test.tsx > LoginPage > links to registration 17ms
 ✓ src/pages/MyBookingsPage.test.tsx > MyBookingsPage > separates upcoming bookings from cancelled or past ones 83ms
 ✓ src/pages/MyBookingsPage.test.tsx > MyBookingsPage > invites the user to browse events when there are no bookings 10ms
 ✓ src/pages/MyBookingsPage.test.tsx > MyBookingsPage > asks for confirmation, then cancels and refreshes 50ms
 ✓ src/pages/MyBookingsPage.test.tsx > MyBookingsPage > leaves the booking alone if the user keeps it 55ms
 ✓ src/pages/MyBookingsPage.test.tsx > MyBookingsPage > shows why a cancellation was refused 46ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > starts at one ticket and shows the total 30ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > updates the total as tickets are added 78ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > cannot go above the seats available or below one 27ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > confirms with the chosen ticket count 28ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > shows a server error and locks the form while submitting 6ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > closes on Cancel 14ms
 ✓ src/auth/AuthContext.test.tsx > AuthProvider > is immediately ready and signed out when no token is stored 24ms
 ✓ src/auth/AuthContext.test.tsx > AuthProvider > restores the user from a stored token 7ms
 ✓ src/auth/AuthContext.test.tsx > AuthProvider > discards a stored token the server no longer accepts 5ms
 ✓ src/auth/AuthContext.test.tsx > AuthProvider > stores the token on login and registration, and clears it on logout 66ms
 ✓ src/auth/AuthContext.test.tsx > AuthProvider > signs out when the API reports an expired session 5ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > summarises the booking 60ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > uses singular wording for one ticket 3ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > offers a Cancel button for a cancellable booking 25ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > hides the Cancel button when the booking can no longer be cancelled 3ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > labels a cancelled booking and offers no actions 3ms
 ✓ src/components/TicketCard.test.tsx > TicketCard > shows the event name, venue, category and price 62ms
 ✓ src/components/TicketCard.test.tsx > TicketCard > opens booking for the event when "Book" is pressed 25ms
 ✓ src/components/TicketCard.test.tsx > TicketCard > disables the button and says "Sold out" when no seats remain 4ms
 ✓ src/components/TicketCard.test.tsx > TicketCard > disables the button once the event has started 4ms
 ✓ src/components/TicketCard.test.tsx > TicketCard > flags low availability 5ms
 ✓ src/components/NavBar.test.tsx > NavBar > offers sign-in and registration to visitors 57ms
 ✓ src/components/NavBar.test.tsx > NavBar > shows bookings and sign-out to a customer, but not event management 10ms
 ✓ src/components/NavBar.test.tsx > NavBar > shows event management to admins 5ms
 ✓ src/components/ProtectedRoute.test.tsx > ProtectedRoute > sends signed-out visitors to the login page 24ms
 ✓ src/components/ProtectedRoute.test.tsx > ProtectedRoute > waits while the stored session is being checked 3ms
 ✓ src/components/ProtectedRoute.test.tsx > ProtectedRoute > shows the page to a signed-in user 2ms
 ✓ src/components/ProtectedRoute.test.tsx > ProtectedRoute > keeps regular users out of admin pages 2ms
 ✓ src/components/ProtectedRoute.test.tsx > ProtectedRoute > lets admins into admin pages 2ms
 ✓ src/api/client.test.ts > createApiClient > sends the bearer token and a JSON body 5ms
 ✓ src/api/client.test.ts > createApiClient > omits the Authorization header when signed out 0ms
 ✓ src/api/client.test.ts > createApiClient > builds a query string and skips blank values 0ms
 ✓ src/api/client.test.ts > createApiClient > returns undefined for 204 No Content 1ms
 ✓ src/api/client.test.ts > createApiClient > throws an ApiError carrying the server message, code and field details 1ms
 ✓ src/api/client.test.ts > createApiClient > signs the user out when an authenticated request returns 401 0ms
 ✓ src/api/client.test.ts > createApiClient > does not sign out on a 401 from a request that carried no token (e.g. wrong password) 1ms
 ✓ src/api/client.test.ts > createApiClient > explains when the server cannot be reached 0ms
 ✓ src/lib/format.test.ts > formatPrice > shows two decimals with a currency symbol 2ms
 ✓ src/lib/format.test.ts > datetime-local conversion > round-trips a UTC instant through the local input format 0ms
 ✓ src/lib/format.test.ts > clampTickets > clamps %p within 1..%p to %p 0ms
 ✓ src/lib/format.test.ts > clampTickets > clamps %p within 1..%p to %p 0ms
 ✓ src/lib/format.test.ts > clampTickets > clamps %p within 1..%p to %p 0ms
 ✓ src/lib/format.test.ts > clampTickets > clamps %p within 1..%p to %p 0ms
 ✓ src/lib/format.test.ts > clampTickets > clamps %p within 1..%p to %p 0ms
 ✓ src/lib/format.test.ts > clampTickets > never goes below 1 even if no seats are left 0ms
 ✓ src/lib/eventStatus.test.ts > getAvailability > lets people book an upcoming event with plenty of seats 2ms
 ✓ src/lib/eventStatus.test.ts > getAvailability > warns when only a few seats remain 0ms
 ✓ src/lib/eventStatus.test.ts > getAvailability > uses singular wording for the last seat 0ms
 ✓ src/lib/eventStatus.test.ts > getAvailability > blocks booking when sold out 0ms
 ✓ src/lib/eventStatus.test.ts > getAvailability > blocks booking once the event has started, even with seats left 0ms
 ✓ src/lib/eventStatus.test.ts > getAvailability > reports "started" ahead of "sold out" for a past, full event 0ms

 Test Files  14 passed (14)
      Tests  76 passed (76)
   Start at  14:56:19
   Duration  13.02s (environment 40%, tests 40%, setup 11%, import 4%, worker 3%, transform 1%)

Environment  jsdom was created 14 times · 4.54s total, 40% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   91.93 |    90.58 |   82.51 |   93.51 |                   
 src               |       0 |      100 |       0 |       0 |                   
  App.tsx          |       0 |      100 |       0 |       0 | 13                
 src/api           |   70.21 |     90.9 |   17.64 |   68.29 |                   
  client.ts        |   96.77 |    90.32 |      75 |     100 | 44,61-62          
  index.ts         |   18.75 |      100 |       0 |   18.75 | 8,16-34           
 src/auth          |   97.29 |       75 |     100 |     100 |                   
  AuthContext.tsx  |   96.77 |       75 |     100 |     100 | 19                
 src/components    |    95.5 |     95.4 |   90.47 |   97.36 |                   
  ...atsDialog.tsx |     100 |       75 |     100 |     100 | 28                
  BookDialog.tsx   |   91.66 |      100 |   83.33 |    90.9 | 47                
  EventFilters.tsx |   91.66 |      100 |    87.5 |      90 | 34                
  Modal.tsx        |     100 |       50 |     100 |     100 | 14-22             
  Toast.tsx        |   83.33 |       80 |      60 |     100 | 29                
 src/lib           |   97.22 |    92.85 |     100 |   96.55 |                   
  format.ts        |   95.23 |     87.5 |     100 |   93.75 | 56                
 src/pages         |   94.44 |    85.88 |   88.88 |   97.18 |                   
  AdminPage.tsx    |   90.47 |       75 |      80 |   91.89 | 114,122,133       
  EventsPage.tsx   |   94.11 |    86.11 |   93.75 |   97.72 | 117               
  ...kingsPage.tsx |   94.11 |    86.95 |      90 |     100 | 26,57,96          
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 91.93% ( 342/372 )
Branches     : 90.58% ( 202/223 )
Functions    : 82.51% ( 118/143 )
Lines        : 93.51% ( 303/324 )
================================================================================
```
</details>

# Test report

Generated from a real run on 2026-12-13. Backend: 137 tests passing. Frontend: 91 tests passing.

## Backend (Jest + Supertest)
```
-----------------------|---------|----------|---------|---------|-------------------
File                   | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-----------------------|---------|----------|---------|---------|-------------------
All files              |   99.52 |    96.96 |     100 |   99.47 |                   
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
  demoEvents.ts        |     100 |      100 |     100 |     100 |                   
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
Statements   : 99.52% ( 415/417 )
Branches     : 96.96% ( 128/132 )
Functions    : 100% ( 109/109 )
Lines        : 99.47% ( 380/382 )
================================================================================
Test Suites: 11 passed, 11 total
Tests:       137 passed, 137 total
Snapshots:   0 total
Time:        5.612 s, estimated 6 s
Ran all test suites.
```

## Frontend (Vitest + Testing Library)
```

 RUN  v5.1.2 /home/claude/event-ticket-booking/frontend
      Coverage enabled with v8

 ✓ src/pages/EventsPage.test.tsx > EventsPage > lists upcoming events with a count 115ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > searches by name once the user pauses typing 376ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > filters by a category chip and by price range 744ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > filters by city using the quick city chips and lets the user switch it off again 673ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > shows an empty state with a way to clear filters 679ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > books the chosen number of tickets and refreshes the list 68ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > keeps the dialog open and explains why a booking failed 46ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > offers a retry when events cannot be loaded 30ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > lists events with their code and remaining seats 52ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > summarises the catalogue in headline numbers 17ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > creates an event from the form, sending normalised values to the API 308ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > shows the server's message when the event code is already used 205ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > edits an event, prefilled with its current details 84ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > adds seats to an event 47ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > deletes an event only after confirmation 35ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > explains why an event with bookings cannot be deleted 31ms
 ✓ src/pages/RegisterPage.test.tsx > RegisterPage > creates the account and lands on the events page 224ms
 ✓ src/pages/RegisterPage.test.tsx > RegisterPage > lists the server's validation problems 141ms
 ✓ src/pages/RegisterPage.test.tsx > RegisterPage > explains when the email is already registered 136ms
 ✓ src/pages/LoginPage.test.tsx > LoginPage > signs in with the entered credentials and goes to the events page 217ms
 ✓ src/pages/LoginPage.test.tsx > LoginPage > shows the server's reason when sign-in fails 96ms
 ✓ src/pages/LoginPage.test.tsx > LoginPage > links to registration 15ms
 ✓ src/pages/MyBookingsPage.test.tsx > MyBookingsPage > separates upcoming bookings from cancelled or past ones 105ms
 ✓ src/pages/MyBookingsPage.test.tsx > MyBookingsPage > invites the user to browse events when there are no bookings 11ms
 ✓ src/pages/MyBookingsPage.test.tsx > MyBookingsPage > asks for confirmation, then cancels and refreshes 62ms
 ✓ src/pages/MyBookingsPage.test.tsx > MyBookingsPage > leaves the booking alone if the user keeps it 59ms
 ✓ src/pages/MyBookingsPage.test.tsx > MyBookingsPage > shows why a cancellation was refused 47ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > starts at one ticket and shows the total 39ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > updates the total as tickets are added 82ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > cannot go above the seats available or below one 34ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > confirms with the chosen ticket count 28ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > shows a server error and locks the form while submitting 7ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > closes on Cancel 12ms
 ✓ src/components/TicketCard.test.tsx > TicketCard > shows the event name, venue, category and price 86ms
 ✓ src/components/TicketCard.test.tsx > TicketCard > opens booking for the event when "Book" is pressed 24ms
 ✓ src/components/TicketCard.test.tsx > TicketCard > disables the button and says "Sold out" when no seats remain 6ms
 ✓ src/components/TicketCard.test.tsx > TicketCard > disables the button once the event has started 6ms
 ✓ src/components/TicketCard.test.tsx > TicketCard > flags low availability 7ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > summarises the booking 87ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > uses singular wording for one ticket 6ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > offers a Cancel button for a cancellable booking 25ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > hides the Cancel button when the booking can no longer be cancelled 5ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > labels a cancelled booking and offers no actions 6ms
 ✓ src/auth/AuthContext.test.tsx > AuthProvider > is immediately ready and signed out when no token is stored 39ms
 ✓ src/auth/AuthContext.test.tsx > AuthProvider > restores the user from a stored token 8ms
 ✓ src/auth/AuthContext.test.tsx > AuthProvider > discards a stored token the server no longer accepts 5ms
 ✓ src/auth/AuthContext.test.tsx > AuthProvider > stores the token on login and registration, and clears it on logout 67ms
 ✓ src/auth/AuthContext.test.tsx > AuthProvider > signs out when the API reports an expired session 5ms
 ✓ src/components/NavBar.test.tsx > NavBar > offers sign-in and registration to visitors 71ms
 ✓ src/components/NavBar.test.tsx > NavBar > shows bookings and sign-out to a customer, but not event management 11ms
 ✓ src/components/NavBar.test.tsx > NavBar > shows event management to admins 6ms
 ✓ src/components/ProtectedRoute.test.tsx > ProtectedRoute > sends signed-out visitors to the login page 23ms
 ✓ src/components/ProtectedRoute.test.tsx > ProtectedRoute > waits while the stored session is being checked 3ms
 ✓ src/components/ProtectedRoute.test.tsx > ProtectedRoute > shows the page to a signed-in user 2ms
 ✓ src/components/ProtectedRoute.test.tsx > ProtectedRoute > keeps regular users out of admin pages 2ms
 ✓ src/components/ProtectedRoute.test.tsx > ProtectedRoute > lets admins into admin pages 1ms
 ✓ src/api/client.test.ts > createApiClient > sends the bearer token and a JSON body 5ms
 ✓ src/api/client.test.ts > createApiClient > omits the Authorization header when signed out 0ms
 ✓ src/api/client.test.ts > createApiClient > builds a query string and skips blank values 1ms
 ✓ src/api/client.test.ts > createApiClient > returns undefined for 204 No Content 1ms
 ✓ src/api/client.test.ts > createApiClient > throws an ApiError carrying the server message, code and field details 1ms
 ✓ src/api/client.test.ts > createApiClient > signs the user out when an authenticated request returns 401 0ms
 ✓ src/api/client.test.ts > createApiClient > does not sign out on a 401 from a request that carried no token (e.g. wrong password) 1ms
 ✓ src/api/client.test.ts > createApiClient > explains when the server cannot be reached 0ms
 ✓ src/lib/categoryTheme.test.ts > getCategoryTheme > gives concert its own colours and pattern 2ms
 ✓ src/lib/categoryTheme.test.ts > getCategoryTheme > gives comedy its own colours and pattern 0ms
 ✓ src/lib/categoryTheme.test.ts > getCategoryTheme > gives sports its own colours and pattern 0ms
 ✓ src/lib/categoryTheme.test.ts > getCategoryTheme > gives conference its own colours and pattern 0ms
 ✓ src/lib/categoryTheme.test.ts > getCategoryTheme > gives theatre its own colours and pattern 0ms
 ✓ src/lib/categoryTheme.test.ts > getCategoryTheme > gives festival its own colours and pattern 0ms
 ✓ src/lib/categoryTheme.test.ts > getCategoryTheme > gives workshop its own colours and pattern 0ms
 ✓ src/lib/categoryTheme.test.ts > getCategoryTheme > is case-insensitive and ignores surrounding spaces 0ms
 ✓ src/lib/categoryTheme.test.ts > getCategoryTheme > falls back to a neutral theme for categories it does not know 0ms
 ✓ src/lib/categoryTheme.test.ts > getCategoryTheme > uses a different gradient for every known category 0ms
 ✓ src/lib/categoryTheme.test.ts > titleCase > capitalises each word 0ms
 ✓ src/lib/format.test.ts > formatPrice > shows whole rupees without decimals 2ms
 ✓ src/lib/format.test.ts > formatPrice > keeps two decimals when there are paise 0ms
 ✓ src/lib/format.test.ts > formatPrice > groups digits the Indian way (lakhs) 0ms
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

 Test Files  15 passed (15)
      Tests  91 passed (91)
   Start at  15:37:24
   Duration  14.52s (tests 43%, environment 38%, setup 11%, import 4%, worker 3%, transform 1%)

Environment  jsdom was created 15 times · 4.83s total, 38% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |    90.3 |    88.16 |   82.24 |   91.37 |                   
 src               |       0 |      100 |       0 |       0 |                   
  App.tsx          |       0 |      100 |       0 |       0 | 14                
 src/api           |   70.21 |     90.9 |   17.64 |   68.29 |                   
  client.ts        |   96.77 |    90.32 |      75 |     100 | 44,61-62          
  index.ts         |   18.75 |      100 |       0 |   18.75 | 8,16-34           
 src/auth          |   97.29 |       75 |     100 |     100 |                   
  AuthContext.tsx  |   96.77 |       75 |     100 |     100 | 19                
 src/components    |    87.9 |       88 |   84.74 |   87.96 |                   
  ...atsDialog.tsx |     100 |       75 |     100 |     100 | 28                
  BookDialog.tsx   |   91.66 |      100 |   83.33 |    90.9 | 47                
  EventFilters.tsx |   90.47 |      100 |   85.71 |   88.23 | 43,85             
  EventPoster.tsx  |   52.63 |    27.27 |   57.14 |      50 | 18-29,43-72       
  Footer.tsx       |       0 |      100 |       0 |       0 | 2                 
  Modal.tsx        |     100 |       50 |     100 |     100 | 14-22             
  Toast.tsx        |   83.33 |       80 |      60 |     100 | 29                
 src/lib           |   97.82 |    94.44 |     100 |   97.36 |                   
  format.ts        |   95.83 |       90 |     100 |   94.73 | 61                
 src/pages         |   94.64 |    86.66 |   89.83 |   97.29 |                   
  AdminPage.tsx    |   91.48 |    77.77 |   83.33 |   92.85 | 144,152,163       
  EventsPage.tsx   |   94.23 |    87.17 |   94.11 |   97.77 | 138               
  ...kingsPage.tsx |   94.11 |    86.95 |      90 |     100 | 26,58,97          
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 90.3% ( 382/423 )
Branches     : 88.16% ( 216/245 )
Functions    : 82.24% ( 139/169 )
Lines        : 91.37% ( 339/371 )
================================================================================
```

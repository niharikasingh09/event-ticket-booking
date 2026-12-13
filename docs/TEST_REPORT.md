# Test report

Generated from a real run on 2026-12-13. Backend: 141 tests passing. Frontend: 141 tests passing.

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
Statements   : 99.52% ( 417/419 )
Branches     : 96.96% ( 128/132 )
Functions    : 100% ( 110/110 )
Lines        : 99.47% ( 382/384 )
================================================================================
Test Suites: 11 passed, 11 total
Tests:       141 passed, 141 total
Snapshots:   0 total
Time:        5.002 s
Ran all test suites.
```

## Frontend (Vitest + Testing Library)
```

 RUN  v5.1.2 /home/claude/event-ticket-booking/frontend
      Coverage enabled with v8

 ✓ src/pages/EventsPage.test.tsx > EventsPage deep links > starts filtered by the category and city in the URL 100ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage deep links > starts with the search text from the URL 13ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > lists upcoming events with a count 29ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > searches by name once the user pauses typing 380ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > filters by a category chip and by price range 737ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > filters by city using the quick city chips and lets the user switch it off again 655ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > shows an empty state with a way to clear filters 686ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > books the chosen number of tickets and refreshes the list 71ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > keeps the dialog open and explains why a booking failed 55ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > offers a retry when events cannot be loaded 27ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > lists events with their code and remaining seats 58ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > summarises the catalogue in headline numbers 12ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > creates an event from the form, sending normalised values to the API 284ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > shows the server's message when the event code is already used 208ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > edits an event, prefilled with its current details 85ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > adds seats to an event 45ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > deletes an event only after confirmation 30ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > explains why an event with bookings cannot be deleted 36ms
 ✓ src/pages/HomePage.test.tsx > HomePage for visitors > introduces the site without loading any events 107ms
 ✓ src/pages/HomePage.test.tsx > HomePage for visitors > invites visitors to create an account or sign in 39ms
 ✓ src/pages/HomePage.test.tsx > HomePage for visitors > sends a search to the events page 87ms
 ✓ src/pages/HomePage.test.tsx > HomePage for visitors > links the city shortcuts to the events page 26ms
 ✓ src/pages/HomePage.test.tsx > HomePage for signed-in users > shows what is coming up and what is selling fast 56ms
 ✓ src/pages/HomePage.test.tsx > HomePage for signed-in users > hides the "Selling fast" row when nothing is running low 38ms
 ✓ src/pages/HomePage.test.tsx > HomePage for signed-in users > shows event counts on the category tiles 75ms
 ✓ src/pages/HomePage.test.tsx > HomePage for signed-in users > lets them book straight from a row 104ms
 ✓ src/pages/HomePage.test.tsx > HomePage for signed-in users > shows an error with a retry when the events cannot be loaded 68ms
 ✓ src/pages/RegisterPage.test.tsx > RegisterPage > creates the account and lands on the events page 240ms
 ✓ src/pages/RegisterPage.test.tsx > RegisterPage > lists the server's validation problems 149ms
 ✓ src/pages/RegisterPage.test.tsx > RegisterPage > explains when the email is already registered 142ms
 ✓ src/pages/LoginPage.test.tsx > LoginPage > signs in with the entered credentials and goes to the events page 207ms
 ✓ src/pages/LoginPage.test.tsx > LoginPage > shows the server's reason when sign-in fails 90ms
 ✓ src/pages/LoginPage.test.tsx > LoginPage > links to registration 12ms
 ✓ src/pages/MyBookingsPage.test.tsx > MyBookingsPage > separates upcoming bookings from cancelled or past ones 136ms
 ✓ src/pages/MyBookingsPage.test.tsx > MyBookingsPage > invites the user to browse events when there are no bookings 17ms
 ✓ src/pages/MyBookingsPage.test.tsx > MyBookingsPage > asks for confirmation, then cancels and refreshes 72ms
 ✓ src/pages/MyBookingsPage.test.tsx > MyBookingsPage > leaves the booking alone if the user keeps it 45ms
 ✓ src/pages/MyBookingsPage.test.tsx > MyBookingsPage > shows why a cancellation was refused 41ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > starts at one ticket and shows the total 32ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > updates the total as tickets are added 79ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > cannot go above the seats available or below one 30ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > confirms with the chosen ticket count 28ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > shows a server error and locks the form while submitting 7ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > closes on Cancel 13ms
 ✓ src/components/NavBar.test.tsx > NavBar > offers sign-in and registration to visitors 77ms
 ✓ src/components/NavBar.test.tsx > NavBar > shows bookings and sign-out to a customer, but not event management 17ms
 ✓ src/components/NavBar.test.tsx > NavBar > shows event management to admins 11ms
 ✓ src/components/NavBar.test.tsx > NavBar > links to home and the event list for everyone 20ms
 ✓ src/components/NavBar.test.tsx > NavBar > has quick links to each category 11ms
 ✓ src/components/NavBar.test.tsx > NavBar > jumps to a city's events from the city picker 39ms
 ✓ src/components/NavBar.test.tsx > NavBar > goes back to all events when "All cities" is chosen 32ms
 ✓ src/pages/EventDetailPage.test.tsx > EventDetailPage > shows the event with its venue, price and a short description 105ms
 ✓ src/pages/EventDetailPage.test.tsx > EventDetailPage > books tickets from the page 56ms
 ✓ src/pages/EventDetailPage.test.tsx > EventDetailPage > disables booking when the event is sold out 11ms
 ✓ src/pages/EventDetailPage.test.tsx > EventDetailPage > explains when the event does not exist 7ms
 ✓ src/pages/EventDetailPage.test.tsx > EventDetailPage > treats a non-numeric id as not found without calling the API 5ms
 ✓ src/components/TicketCard.test.tsx > TicketCard > shows the event name, venue, category and price 92ms
 ✓ src/components/TicketCard.test.tsx > TicketCard > links the event name to its own page 9ms
 ✓ src/components/TicketCard.test.tsx > TicketCard > opens booking for the event when "Book" is pressed 25ms
 ✓ src/components/TicketCard.test.tsx > TicketCard > disables the button and says "Sold out" when no seats remain 7ms
 ✓ src/components/TicketCard.test.tsx > TicketCard > disables the button once the event has started 7ms
 ✓ src/components/TicketCard.test.tsx > TicketCard > flags low availability 7ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > summarises the booking 94ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > uses singular wording for one ticket 6ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > offers a Cancel button for a cancellable booking 25ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > hides the Cancel button when the booking can no longer be cancelled 5ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > labels a cancelled booking and offers no actions 5ms
 ✓ src/components/Footer.test.tsx > Footer > groups links into labelled columns 103ms
 ✓ src/components/Footer.test.tsx > Footer > has a tagline, legal links and a copyright line for the current year 18ms
 ✓ src/components/EventRow.test.tsx > EventRow > is a named region with a card per event 94ms
 ✓ src/components/EventRow.test.tsx > EventRow > links to the full list when asked to 20ms
 ✓ src/components/EventRow.test.tsx > EventRow > omits the see-all link when there is no destination 11ms
 ✓ src/components/EventRow.test.tsx > EventRow > renders nothing for an empty list 1ms
 ✓ src/components/CategoryTiles.test.tsx > CategoryTiles > links every category to a filtered event list 108ms
 ✓ src/components/CategoryTiles.test.tsx > CategoryTiles > shows how many events each category has when counts are known 46ms
 ✓ src/auth/AuthContext.test.tsx > AuthProvider > is immediately ready and signed out when no token is stored 33ms
 ✓ src/auth/AuthContext.test.tsx > AuthProvider > restores the user from a stored token 7ms
 ✓ src/auth/AuthContext.test.tsx > AuthProvider > discards a stored token the server no longer accepts 5ms
 ✓ src/auth/AuthContext.test.tsx > AuthProvider > stores the token on login and registration, and clears it on logout 70ms
 ✓ src/auth/AuthContext.test.tsx > AuthProvider > signs out when the API reports an expired session 5ms
 ✓ src/pages/InfoPage.test.tsx > InfoPage > renders the about page with a title and sections 77ms
 ✓ src/pages/InfoPage.test.tsx > InfoPage > renders the help page with a title and sections 9ms
 ✓ src/pages/InfoPage.test.tsx > InfoPage > renders the contact page with a title and sections 5ms
 ✓ src/pages/InfoPage.test.tsx > InfoPage > renders the terms page with a title and sections 5ms
 ✓ src/pages/InfoPage.test.tsx > InfoPage > renders the privacy page with a title and sections 12ms
 ✓ src/pages/InfoPage.test.tsx > InfoPage > covers the pages the footer links to 1ms
 ✓ src/pages/InfoPage.test.tsx > NotFoundPage > says the page is missing and offers a way home 8ms
 ✓ src/components/BackToTop.test.tsx > BackToTop > stays hidden near the top of the page 15ms
 ✓ src/components/BackToTop.test.tsx > BackToTop > appears after scrolling down and scrolls smoothly to the top when pressed 65ms
 ✓ src/components/EventPoster.test.tsx > EventPoster > lays a photo over the gradient when one exists for the category 37ms
 ✓ src/components/EventPoster.test.tsx > EventPoster > falls back to the drawn pattern when there is no photo 5ms
 ✓ src/components/ProtectedRoute.test.tsx > ProtectedRoute > sends signed-out visitors to the login page 23ms
 ✓ src/components/ProtectedRoute.test.tsx > ProtectedRoute > waits while the stored session is being checked 2ms
 ✓ src/components/ProtectedRoute.test.tsx > ProtectedRoute > shows the page to a signed-in user 2ms
 ✓ src/components/ProtectedRoute.test.tsx > ProtectedRoute > keeps regular users out of admin pages 2ms
 ✓ src/components/ProtectedRoute.test.tsx > ProtectedRoute > lets admins into admin pages 1ms
 ✓ src/api/client.test.ts > createApiClient > sends the bearer token and a JSON body 6ms
 ✓ src/api/client.test.ts > createApiClient > omits the Authorization header when signed out 1ms
 ✓ src/api/client.test.ts > createApiClient > builds a query string and skips blank values 0ms
 ✓ src/api/client.test.ts > createApiClient > returns undefined for 204 No Content 1ms
 ✓ src/api/client.test.ts > createApiClient > throws an ApiError carrying the server message, code and field details 1ms
 ✓ src/api/client.test.ts > createApiClient > signs the user out when an authenticated request returns 401 1ms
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
 ✓ src/lib/homeSections.test.ts > nextUp > returns upcoming events soonest first and skips ones that have started 2ms
 ✓ src/lib/homeSections.test.ts > nextUp > honours the limit 0ms
 ✓ src/lib/homeSections.test.ts > sellingFast > lists upcoming events with few seats left, fewest first, ignoring sold-out ones 0ms
 ✓ src/lib/homeSections.test.ts > thisWeekend > keeps events on the coming Saturday and Sunday only 0ms
 ✓ src/lib/homeSections.test.ts > thisWeekend > on a Saturday morning still includes today and tomorrow, but not events already started 0ms
 ✓ src/lib/homeSections.test.ts > countByCategory > counts events per lower-cased category 0ms
 ✓ src/lib/eventStatus.test.ts > getAvailability > lets people book an upcoming event with plenty of seats 2ms
 ✓ src/lib/eventStatus.test.ts > getAvailability > warns when only a few seats remain 0ms
 ✓ src/lib/eventStatus.test.ts > getAvailability > uses singular wording for the last seat 0ms
 ✓ src/lib/eventStatus.test.ts > getAvailability > blocks booking when sold out 0ms
 ✓ src/lib/eventStatus.test.ts > getAvailability > blocks booking once the event has started, even with seats left 0ms
 ✓ src/lib/eventStatus.test.ts > getAvailability > reports "started" ahead of "sold out" for a past, full event 0ms
 ✓ src/lib/categoryInfo.test.ts > categoryInfo > has a plural label and a blurb for every themed category 2ms
 ✓ src/lib/categoryInfo.test.ts > categoryInfo > labels in plural form 0ms
 ✓ src/lib/categoryInfo.test.ts > categoryInfo > falls back gracefully for categories it does not know 0ms
 ✓ src/lib/photos.test.ts > photoUrl > returns nothing for a name with no photo in src/assets/photos 1ms

 Test Files  26 passed (26)
      Tests  141 passed (141)
   Start at  15:49:26
   Duration  22.18s (environment 42%, tests 37%, setup 12%, import 4%, worker 4%, transform 1%)

Environment  jsdom was created 26 times · 8.13s total, 42% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   92.72 |    91.64 |   86.41 |   93.79 |                   
 src               |       0 |      100 |       0 |       0 |                   
  App.tsx          |       0 |      100 |       0 |       0 | 21-36             
 src/api           |   68.75 |     90.9 |   16.66 |   66.66 |                   
  client.ts        |   96.77 |    90.32 |      75 |     100 | 44,61-62          
  index.ts         |   17.64 |      100 |       0 |   17.64 | 8,16-35           
 src/auth          |   97.29 |       75 |     100 |     100 |                   
  AuthContext.tsx  |   96.77 |       75 |     100 |     100 | 19                
 src/components    |   93.37 |    95.79 |   90.12 |   93.83 |                   
  ...atsDialog.tsx |     100 |       75 |     100 |     100 | 28                
  BookDialog.tsx   |   91.66 |      100 |   83.33 |    90.9 | 47                
  EventFilters.tsx |      90 |      100 |   85.71 |    87.5 | 41,83             
  EventPoster.tsx  |      90 |     92.3 |   85.71 |   89.47 | 71-73             
  Modal.tsx        |     100 |       50 |     100 |     100 | 14-22             
  ScrollToTop.tsx  |       0 |      100 |       0 |       0 | 6-10              
  Toast.tsx        |   83.33 |       80 |      60 |     100 | 29                
 src/lib           |   96.29 |     92.3 |   94.87 |   96.73 |                   
  format.ts        |   95.83 |       90 |     100 |   94.73 | 61                
  homeSections.ts  |     100 |    88.88 |     100 |     100 | 16                
  photos.ts        |      80 |      100 |      50 |      75 | 12                
  ...okingFlow.tsx |   89.47 |    83.33 |      75 |   94.44 | 40                
 src/pages         |   95.49 |    88.57 |    93.1 |   97.67 |                   
  AdminPage.tsx    |   91.66 |    77.77 |   83.33 |   93.02 | 146,154,165       
  ...etailPage.tsx |   96.77 |    88.88 |     100 |     100 | 28,103            
  EventsPage.tsx   |   94.11 |    91.11 |      95 |   95.45 | 55,72             
  HomePage.tsx     |     100 |    91.66 |     100 |     100 | 61-71             
  InfoPage.tsx     |      80 |       50 |     100 |     100 | 8                 
  ...kingsPage.tsx |   94.28 |    86.95 |      90 |     100 | 28,60,99          
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 92.72% ( 561/605 )
Branches     : 91.64% ( 307/335 )
Functions    : 86.41% ( 210/243 )
Lines        : 93.79% ( 499/532 )
================================================================================
```

-- RLS Policy Test Scenarios
-- These queries can be used to verify RLS policies work correctly

-- Test 1: Authenticated user can select their own user record
-- Expected: Returns user's own record
-- SET auth.uid = 'user-uuid-here';
-- SELECT * FROM users WHERE id = auth.uid();

-- Test 2: Authenticated user cannot select other users' records
-- Expected: Returns empty result set
-- SET auth.uid = 'user-uuid-here';
-- SELECT * FROM users WHERE id != auth.uid() AND role = 'attendee';

-- Test 3: Anyone can select organizer profiles
-- Expected: Returns all organizer records
-- SELECT * FROM users WHERE role = 'organizer';

-- Test 4: Anonymous user can select published events
-- Expected: Returns published events only
-- SET auth.uid = NULL;
-- SELECT * FROM events WHERE status = 'published';

-- Test 5: Anonymous user cannot select draft events
-- Expected: Returns empty result set
-- SET auth.uid = NULL;
-- SELECT * FROM events WHERE status = 'draft';

-- Test 6: Organizer can select their own events (all statuses)
-- Expected: Returns organizer's events regardless of status
-- SET auth.uid = 'organizer-uuid-here';
-- SELECT * FROM events WHERE organizer_id = auth.uid();

-- Test 7: Organizer cannot select other organizers' draft events
-- Expected: Returns empty result set for draft events of other organizers
-- SET auth.uid = 'organizer-uuid-here';
-- SELECT * FROM events WHERE organizer_id != auth.uid() AND status = 'draft';

-- Test 8: User can select tickets matching their email
-- Expected: Returns tickets for user's email
-- SET auth.email = 'user@example.com';
-- SELECT * FROM tickets WHERE customer_email = auth.email();

-- Test 9: Organizer can select tickets for their events
-- Expected: Returns tickets for events organized by the user
-- SET auth.uid = 'organizer-uuid-here';
-- SELECT t.* FROM tickets t 
-- JOIN events e ON e.id = t.event_id 
-- WHERE e.organizer_id = auth.uid();

-- Test 10: Guest can insert tickets (no authentication required)
-- Expected: Insert succeeds
-- SET auth.uid = NULL;
-- INSERT INTO tickets (event_id, customer_name, customer_email, quantity, total_price)
-- VALUES ('event-uuid', 'Guest User', 'guest@example.com', 1, 50.00);

-- Test 11: User can select their own transactions
-- Expected: Returns transactions for user's tickets
-- SET auth.uid = 'user-uuid-here';
-- SELECT tr.* FROM transactions tr
-- JOIN tickets t ON t.id = tr.ticket_id
-- WHERE t.user_id = auth.uid();

-- Test 12: Only service role can insert transactions
-- Expected: Insert fails for regular users, succeeds for service role
-- SET auth.role = 'authenticated';
-- INSERT INTO transactions (ticket_id, amount) VALUES ('ticket-uuid', 50.00); -- Should fail
-- SET auth.role = 'service_role';
-- INSERT INTO transactions (ticket_id, amount) VALUES ('ticket-uuid', 50.00); -- Should succeed
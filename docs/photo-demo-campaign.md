# Which cars are waiting for photos?

Run one organic experiment with 30 UK dealerships. Start after the photo example works on the public page and the booking link opens the 15-minute appointment. Do not send dealership data or use employer contact lists.

## Week one

Choose ten sites with an existing professional introduction, ten independent used-car sites and ten franchise sites. Record one row per site in the existing sales pipeline. Include source, role, first contact date, current process, next step, booked date, attended date, scope requested, outcome and owner. Deduplicate group introductions. Use only appropriate business contacts.

### LinkedIn draft

A car has been in stock for 12 days. Who knows whether it's waiting for photos or ready for the advert?

Try this with four sample cars. Filter the waiting list, move the grey estate into the studio and see what changes. How does your team handle that handover today?

https://forecourt.me/for/photo-status?utm_source=linkedin

### Facebook draft

The photographer has finished. Sales is still asking which cars are ready. Where does your team record that update?

Try the sample photo list and move the grey estate to Done. The advert still needs a separate check. What would you add?

https://forecourt.me/for/photo-status?utm_source=facebook

### Personal introduction draft

Hi [first name], how do you keep track of used cars waiting for photos? I work in car sales and have built a shared list for that handover. You can try it with sample stock here. If it looks useful, I'd be happy to spend 15 minutes walking through how it would fit your site.

https://forecourt.me/for/photo-status?utm_source=intro

## Fifteen-minute meeting

- Minutes 0–4. Ask who owns the queue, where it lives, how many cars are waiting and what happened on the last missed handover.
- Minutes 4–8. Let the buyer filter the queue, move the estate through preparation and identify the next person responsible.
- Minutes 8–12. Check how stock arrives, who can update it, and who publishes the advert. Identify one measurable delay.
- Minutes 12–15. Agree a named owner and a baseline. Offer a written one-site scope only if there is a real problem. Keep the paid pilot subject to release checks.

## Friday review

Compare views, first tries and link clicks by channel in Office Overview. Repeat visits, bots and untagged staff can distort the counts. Signed-in users and utm_source=staff are excluded by the component. Direct calls can inflate these totals. Report confirmed bookings from Cal.com and attendance from the meeting log separately. Use the introduction record or ask the buyer for their source. Never infer an individual journey from these totals.

Review after ten introductions. No replies means revisit the opening question. Tries but no clicks means ask buyers what is missing. Clicks without bookings means check availability and the booking form. If five attended demos produce no written scopes, interview the buyers before spending on ads.

## Staging checks

Apply supabase/demo-totals.sql to the isolated control plane and enable DEMO_COUNTS_ENABLED=true there. With a signed-out browser, open the LinkedIn link, change a car twice, and click through once. Expect one view, one try and one click. Repeat signed in and with utm_source=staff. Expect no increases. Confirm an owner sees the counts and a non-owner cannot load the report. No paid analytics package is required.

# Manual test checklist

| # | Test | Expected result | Pass |
|---|---|---|---|
| 1 | Register with mismatched passwords | "Passwords must match." under the field | ☐ |
| 2 | Register a new account | Logged in and sent to the dashboard | ☐ |
| 3 | Refresh any page | Still logged in, data still there | ☐ |
| 4 | Open `/dashboard` while logged out | Redirected to `/login` | ☐ |
| 5 | Exercises: type in search | Results update after a short pause | ☐ |
| 6 | Exercises: filter + sort + change page | List updates, page resets to 1 | ☐ |
| 7 | Add, edit and delete a custom exercise | Changes appear immediately and survive refresh | ☐ |
| 8 | Open `/exercises/1` | Steps, targets, tips and video shown | ☐ |
| 9 | Open `/exercises/999` | "Exercise not found" message | ☐ |
| 10 | Add an exercise to a routine from the modal (empty fields first) | Errors shown, then it appears in the routine | ☐ |
| 11 | Routines: start a workout, log weights, finish | Workout saved, dashboard and history update | ☐ |
| 12 | Exercise page after the workout | "Your best" shows the logged weight | ☐ |
| 13 | History: change range and routine, sort by date | Rows and totals update | ☐ |
| 14 | History: download CSV and JSON | Files contain the filtered workouts | ☐ |
| 15 | Open an unknown URL like `/xyz` | 404 page | ☐ |
| 16 | Switch to light mode, change page, refresh | Theme stays light | ☐ |
| 17 | Phone width: open the menu, navigate, close it | Drawer works, current page highlighted | ☐ |
| 18 | Keyboard only: Tab through a form and submit | Focus ring visible on every control | ☐ |
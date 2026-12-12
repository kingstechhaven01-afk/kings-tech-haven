# Keeping the store awake (free Render plan)

**Problem.** On Render's free plan the store goes to sleep after about 15 minutes with no visitors.
The next person to open the website or the installed app sees Render's "waking up / loading" screen
for up to a minute.

**Fix (free).** A free scheduler visits `https://kings-tech-haven.onrender.com/api/ping` every
10 minutes, so the store never sleeps.

- `/api/ping` (src/app/api/ping/route.ts) answers `ok` and does not touch the database, so Neon's free
  database can still rest and its free compute hours are not used up. Do not point the pinger at
  `/api/v1/health`, which queries the database.
- One free Render web service gets 750 instance hours a month, which covers running all month
  (31 × 24 = 744). Keep only ONE free web service awake in the Render workspace, or the hours run out.
- Scheduler: **cron-job.org** (free, allows business sites). UptimeRobot's free plan is for
  non-commercial use only, and GitHub Actions on a private repo would use up the free minutes.

## Set-up on cron-job.org (one time, ~3 minutes, works on a phone)

1. Open https://console.cron-job.org/signup and sign up with the store email. Confirm the email.
2. Tap **Create cronjob**.
3. Title: `KTH keep awake`. URL: `https://kings-tech-haven.onrender.com/api/ping`
4. Execution schedule: **Every 10 minutes**.
5. Optional: under Notifications, tick "execution of the cronjob fails" to get an email if the store is down.
6. Tap **Create**.

Optional second job: the daily birthday/welcome job, URL
`https://kings-tech-haven.onrender.com/api/v1/cron/daily?key=YOUR_CRON_SECRET`, every day at 07:00
(needs `CRON_SECRET` set on Render → Environment).

## When the store moves to a paid plan
Paid Render plans never sleep, so the cron-job.org job can be deleted then (or kept as a free
"store is down" alarm).

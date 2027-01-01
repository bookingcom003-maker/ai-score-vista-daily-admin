# Google Play install reporting setup

This project imports the official Google Play Console Statistics > Installs CSV export for Android package `com.aiscorevista.app`. It does not estimate Play installs from website visits or app opens.

## 1. Create a Google service account

1. Open Google Cloud Console and select or create a Cloud project.
2. Enable the Google Cloud Storage JSON API.
3. Create a service account and create a JSON key for it.
4. Keep the JSON key private. Do not commit it to GitHub or send it in chat.

## 2. Grant Play Console report access

1. Open Google Play Console.
2. Go to **Users and permissions** and invite the service account email from the JSON key.
3. Grant **View app information** with **Global** access so it can read bulk reports.
4. Open **Manage account > Play apps reports > Statistics** and copy the Cloud Storage URI. It begins with `gs://pubsite_prod_rev_`.

## 3. Configure Supabase Edge Function secrets

In Supabase Dashboard for project `reprdjednjjaicdydxkg`, open **Edge Functions > Secrets** and add:

- `PLAY_STORE_SERVICE_ACCOUNT_JSON`: the complete contents of the downloaded service-account JSON key.
- `PLAY_STORE_REPORTS_BUCKET`: the bucket identifier from the Cloud Storage URI, without the `gs://` prefix.
- `PLAY_STORE_SYNC_SECRET`: a long random secret used only for the scheduled job.

Do not add these values to the browser app or GitHub.

## 4. Configure the Vercel scheduled job

In the Vercel project `ai-score-vista-daily-admin`, add the environment variable:

- `CRON_SECRET`: exactly the same value as Supabase `PLAY_STORE_SYNC_SECRET`.

Apply it to Production and redeploy. Vercel calls `/api/play-store-sync` daily at 06:00 UTC (07:00 Lagos time). The Admin Statistics page also has a manual **Sync Play Reports** action.

## 5. Reporting delay

Google's bulk CSV exports are daily data, but Google says they are typically posted 3–7 days later. The dashboard therefore shows the latest report date and its daily install totals separately from today's figures. It cannot truthfully show same-day Play Store installs before Google publishes them.

## Metrics shown

- Daily, weekly and monthly device installs and user installs.
- Daily, weekly and monthly uninstalls.
- Latest reported day's installs.
- Current device installs, current user installs and cumulative total user installs.
- Daily active users are measured independently by AI SCORE VISTA app/web activity tracking.

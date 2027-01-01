export default async function handler(req, res) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ success: false, error: "Unauthorized scheduled sync." });
  }

  try {
    const response = await fetch(
      "https://reprdjednjjaicdydxkg.supabase.co/functions/v1/sync-play-store-installs",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-sync-secret": secret,
          Authorization: `Bearer ${secret}`,
        },
      }
    );
    const result = await response.json();
    return res.status(response.status).json(result);
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error?.message || "Could not contact the Play Store reporting function.",
    });
  }
}

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization) {
      return new Response(JSON.stringify({ error: "Authentication required" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const url = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const userClient = createClient(url, anonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: userData, error: userError } = await userClient.auth.getUser();
    if (userError || !userData.user) {
      return new Response(JSON.stringify({ error: "Invalid session" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: isAdmin, error: adminError } = await userClient.rpc("is_admin");
    if (adminError || isAdmin !== true) {
      return new Response(JSON.stringify({ error: "Administrator access required" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const notificationId = body?.notification_id;
    if (typeof notificationId !== "string" || !notificationId) {
      return new Response(JSON.stringify({ error: "notification_id is required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const [{ data: notification, error: notificationError }, { data: subscriptions, error: subscriptionError }, { data: vapid, error: vapidError }] = await Promise.all([
      admin.from("notifications").select("id,title,message,created_at").eq("id", notificationId).single(),
      admin.from("notification_push_subscriptions").select("endpoint,p256dh,auth"),
      admin.rpc("get_notification_vapid_config"),
    ]);

    if (notificationError || !notification) throw notificationError || new Error("Notification not found");
    if (subscriptionError) throw subscriptionError;
    if (vapidError || !vapid?.private_key || !vapid?.public_key) throw vapidError || new Error("Push credentials unavailable");

    webpush.setVapidDetails("mailto:aiscorevista@gmail.com", vapid.public_key, vapid.private_key);
    const payload = JSON.stringify({
      title: notification.title || "AI SCORE VISTA",
      body: notification.message || "You have a new announcement.",
      url: "/?page=notifications",
      tag: "aisv-" + notification.id,
    });

    let delivered = 0;
    let expired = 0;
    let failed = 0;
    for (const row of subscriptions || []) {
      try {
        await webpush.sendNotification(
          { endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } },
          payload,
          { TTL: 172800, urgency: "high" },
        );
        delivered++;
      } catch (error) {
        const statusCode = (error as { statusCode?: number })?.statusCode;
        if (statusCode === 404 || statusCode === 410) {
          await admin.from("notification_push_subscriptions").delete().eq("endpoint", row.endpoint);
          expired++;
        } else {
          failed++;
          console.error("Push endpoint delivery error:", statusCode || error);
        }
      }
    }

    return new Response(JSON.stringify({
      success: true, attempted: subscriptions?.length || 0, delivered, expired, failed,
    }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    console.error("Notification push delivery failed:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Push delivery failed" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
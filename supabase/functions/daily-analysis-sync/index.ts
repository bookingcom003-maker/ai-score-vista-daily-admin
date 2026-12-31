import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const API_KEY = Deno.env.get("API_FOOTBALL_KEY");
const API_BASE = Deno.env.get("API_FOOTBALL_BASE_URL") || "https://v3.football.api-sports.io";
const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const TZ = "Africa/Lagos";
const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const allowedStatuses = new Set(["FT", "AET", "PEN"]);
const marketPriority = ["Over 1.5", "Under 2.5", "Home or Draw", "Away or Draw"];

function lagosDate(offset = 0) {
  const d = new Date(Date.now() + offset * 86400000);
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d);
  const p = Object.fromEntries(parts.map(x => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}
function localKickoff(timestamp: number) {
  const d = new Date(timestamp * 1000);
  return new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false }).format(d);
}
async function api(path: string) {
  const response = await fetch(API_BASE + path, { headers: { "x-apisports-key": API_KEY! } });
  if (!response.ok) throw new Error(`API-Football HTTP ${response.status}`);
  const body = await response.json();
  if (body.errors && Object.keys(body.errors).length) throw new Error("API-Football returned an API error.");
  return body.response || [];
}
function readOdds(response: any[]) {
  const picks: { market: string; selection: string; odds: number; probability: number }[] = [];
  for (const entry of response || []) {
    for (const bookmaker of entry.bookmakers || []) {
      for (const market of bookmaker.bets || []) {
        const name = String(market.name || "").toLowerCase();
        for (const value of market.values || []) {
          const label = String(value.value || "").toLowerCase().replace(/\s+/g, " ").trim();
          const odds = Number(value.odd);
          if (!Number.isFinite(odds) || odds < 1.15 || odds > 1.65) continue;
          let selection = "";
          let marketType = "";
          if ((name.includes("over/under") || name.includes("goals over/under")) && label === "over 1.5") {
            selection = "Over 1.5"; marketType = "Over 1.5";
          } else if ((name.includes("over/under") || name.includes("goals over/under")) && label === "under 2.5") {
            selection = "Under 2.5"; marketType = "Under 2.5";
          } else if (name.includes("double chance") && (label === "home/draw" || label === "1x")) {
            selection = "Home or Draw"; marketType = "Double Chance";
          } else if (name.includes("double chance") && (label === "draw/away" || label === "x2" || label === "away/draw")) {
            selection = "Away or Draw"; marketType = "Double Chance";
          }
          if (selection) picks.push({ market: marketType, selection, odds, probability: 1 / odds });
        }
      }
    }
  }
  const unique = new Map<string, typeof picks[number]>();
  for (const pick of picks) {
    const prev = unique.get(pick.selection);
    if (!prev || pick.odds < prev.odds) unique.set(pick.selection, pick);
  }
  return [...unique.values()].sort((a, b) => b.probability - a.probability);
}
async function getHeadToHeadForms(homeTeamId: number, awayTeamId: number) {
  try {
    const meetings = await api(`/fixtures/headtohead?h2h=${homeTeamId}-${awayTeamId}&last=20&timezone=Africa%2FLagos`);
    const completed = meetings
      .filter((meeting: any) => allowedStatuses.has(meeting.fixture?.status?.short))
      .filter((meeting: any) => Number.isInteger(meeting.score?.fulltime?.home) && Number.isInteger(meeting.score?.fulltime?.away))
      .sort((a: any, b: any) => Number(b.fixture?.timestamp || 0) - Number(a.fixture?.timestamp || 0))
      .slice(0, 5);
    const homeForm: string[] = [];
    const awayForm: string[] = [];
    for (const meeting of completed) {
      const homeScore = Number(meeting.score.fulltime.home);
      const awayScore = Number(meeting.score.fulltime.away);
      const homeId = Number(meeting.teams?.home?.id);
      const awayId = Number(meeting.teams?.away?.id);
      const homeTeamWon = homeScore > awayScore;
      const awayTeamWon = awayScore > homeScore;
      const resultForSelectedHome = homeId === homeTeamId
        ? (homeTeamWon ? "W" : awayTeamWon ? "L" : "D")
        : (awayTeamWon ? "W" : homeTeamWon ? "L" : "D");
      const resultForSelectedAway = resultForSelectedHome === "W" ? "L" : resultForSelectedHome === "L" ? "W" : "D";
      homeForm.push(resultForSelectedHome);
      awayForm.push(resultForSelectedAway);
    }
    return { home_form: homeForm, away_form: awayForm };
  } catch (error) {
    console.error("Head-to-head lookup failed:", error instanceof Error ? error.message : "Unknown error");
    return { home_form: [], away_form: [] };
  }
}

function evaluate(selection: string, home: number, away: number) {
  if (selection === "Over 1.5") return home + away > 1;
  if (selection === "Under 2.5") return home + away < 3;
  if (selection === "Home or Draw") return home >= away;
  if (selection === "Away or Draw") return away >= home;
  return null;
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);
  const authorization = req.headers.get("Authorization") || "";
  const token = authorization.replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "Authentication is required." }, 401);
  try {
    const payloadPart = token.split(".")[1];
    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const claims = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")));
    if (claims.role !== "service_role") {
      const caller = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: authorization } }, auth: { persistSession: false } });
      const { data: userData, error: userError } = await caller.auth.getUser();
      if (userError || !userData?.user) return json({ error: "A valid signed-in administrator session is required." }, 401);
      const [fullAdmin, dailyAdmin] = await Promise.all([caller.rpc("is_admin"), caller.rpc("is_daily_analysis_admin")]);
      if (fullAdmin.error || dailyAdmin.error || (fullAdmin.data !== true && dailyAdmin.data !== true)) return json({ error: "Only an authorized Daily Analysis administrator can run synchronization." }, 403);
    }
  } catch (_authError) {
    return json({ error: "The authorization token is invalid." }, 401);
  }
  if (!API_KEY) return json({ error: "API_FOOTBALL_KEY is missing in Edge Function secrets." }, 500);
  try {
    const dates = [lagosDate(0), lagosDate(1)];
    let inserted = 0, updated = 0, settled = 0, skipped = 0;
    const failures: string[] = [];
    const fixtureCache = new Map<number, any>();
    for (const date of dates) {
      const fixtures = await api(`/fixtures?date=${date}&timezone=Africa%2FLagos`);
      for (const fixture of fixtures) if (fixture.fixture?.id) fixtureCache.set(Number(fixture.fixture.id), fixture);
      const candidates = fixtures.filter((f: any) => {
        const short = f.fixture?.status?.short;
        return f.fixture?.id && ["NS", "TBD"].includes(short) && f.teams?.home?.name && f.teams?.away?.name;
      }).sort((a: any, b: any) => Number(a.fixture.timestamp) - Number(b.fixture.timestamp)).slice(0, 18);
      const { data: existingApi, error: existingError } = await supabase.from("daily_predictions").select("api_fixture_id,match_number,home_team,away_team,source").eq("match_date", date);
      if (existingError) throw existingError;
      const knownIds = new Set((existingApi || []).filter((r: any) => r.source === "api_football" && r.api_fixture_id != null).map((r: any) => Number(r.api_fixture_id)));
      const occupied = new Set((existingApi || []).map((r: any) => Number(r.match_number)));
      const { data: manualRows, error: manualError } = await supabase.from("daily_predictions").select("home_team,away_team").eq("match_date", date).eq("source", "manual");
      if (manualError) throw manualError;
      const manualPairs = new Set((manualRows || []).map((r: any) => `${r.home_team.toLowerCase()}|${r.away_team.toLowerCase()}`));
      const eligible: any[] = [];
      const marketUse = new Map<string, number>();
      for (const fixture of candidates) {
        if (occupied.size + eligible.length >= 5) break;
        const id = Number(fixture.fixture.id);
        if (knownIds.has(id)) continue;
        const pair = `${fixture.teams.home.name.toLowerCase()}|${fixture.teams.away.name.toLowerCase()}`;
        if (manualPairs.has(pair)) { skipped++; continue; }
        try {
          const oddsResponse = await api(`/odds?fixture=${id}`);
          const picks = readOdds(oddsResponse);
          if (!picks.length) { skipped++; continue; }
          eligible.push({ fixture, picks });
        } catch (e) {
          failures.push(`Odds lookup failed for fixture ${id}`);
        }
      }
      for (const item of eligible) {
        if (occupied.size >= 5) break;
        let matchNumber = 1;
        while (occupied.has(matchNumber) && matchNumber <= 5) matchNumber++;
        if (matchNumber > 5) break;
        const f = item.fixture;
        const pick = [...item.picks].sort((a: any, b: any) => {
          const use = (marketUse.get(a.selection) || 0) - (marketUse.get(b.selection) || 0);
          return use || b.probability - a.probability;
        })[0];
        if (!pick) { skipped++; continue; }
        const h2hForms = await getHeadToHeadForms(Number(f.teams.home.id), Number(f.teams.away.id));
        const payload = {
          match_date: date,
          match_number: matchNumber,
          league: [f.league?.country, f.league?.name].filter(Boolean).join(" · ") || "Football",
          home_team: f.teams.home.name,
          away_team: f.teams.away.name,
          kickoff_time: localKickoff(f.fixture.timestamp),
          market_type: pick.market,
          prediction_selection: pick.selection,
          analysis: `Market odds: ${pick.odds.toFixed(2)}`,
          // Store only verified meetings returned by API-Football; never invent missing meetings.
          home_form: h2hForms.home_form.length > 0 && h2hForms.home_form.length <= 5 && h2hForms.home_form.length === h2hForms.away_form.length ? h2hForms.home_form : null,
          away_form: h2hForms.home_form.length > 0 && h2hForms.home_form.length <= 5 && h2hForms.home_form.length === h2hForms.away_form.length ? h2hForms.away_form : null,
          status: "PENDING",
          source: "api_football",
          api_fixture_id: Number(f.fixture.id),
          api_fixture_status: f.fixture.status.short,
          prediction_locked: true,
          last_synced_at: new Date().toISOString()
        };
        const { error } = await supabase.from("daily_predictions").insert(payload);
        if (error) {
          if (error.code === "23505") { skipped++; continue; }
          throw error;
        }
        occupied.add(matchNumber);
        marketUse.set(pick.selection, (marketUse.get(pick.selection) || 0) + 1);
        knownIds.add(Number(f.fixture.id));
        inserted++;
      }
    }
    // Refresh only API-sourced rows. Manual records and published selections are never modified.
    const settlementFloor = lagosDate(-7);
    const { data: pendingRows, error: pendingError } = await supabase.from("daily_predictions").select("*").eq("source", "api_football").gte("match_date", settlementFloor).lte("match_date", dates[1]);
    if (pendingError) throw pendingError;
    for (const row of pendingRows || []) {
      let fixture = fixtureCache.get(Number(row.api_fixture_id));
      if (!fixture) {
        const current = await api(`/fixtures?id=${row.api_fixture_id}&timezone=Africa%2FLagos`);
        fixture = current[0];
      }
      if (!fixture) continue;
      const short = fixture.fixture?.status?.short || null;
      const home = fixture.score?.fulltime?.home;
      const away = fixture.score?.fulltime?.away;
      const patch: Record<string, any> = { api_fixture_status: short, last_synced_at: new Date().toISOString() };
      // Refresh API-provided fixture labels for accurate public history display.
      // This updates descriptive metadata only; published selections and settlements stay untouched.
      const fullLeagueName = [fixture.league?.country, fixture.league?.name].filter(Boolean).join(" · ");
      if (fullLeagueName) patch.league = fullLeagueName;
      if (fixture.teams?.home?.name) patch.home_team = fixture.teams.home.name;
      if (fixture.teams?.away?.name) patch.away_team = fixture.teams.away.name;
      if ((!Array.isArray(row.home_form) || row.home_form.length === 0 || !Array.isArray(row.away_form) || row.away_form.length === 0) && fixture.teams?.home?.id && fixture.teams?.away?.id) {
        const h2hForms = await getHeadToHeadForms(Number(fixture.teams.home.id), Number(fixture.teams.away.id));
        // Save one to five verified meetings when available. A short history must not abort the daily sync.
        if (h2hForms.home_form.length > 0 && h2hForms.home_form.length <= 5 && h2hForms.home_form.length === h2hForms.away_form.length) {
          patch.home_form = h2hForms.home_form;
          patch.away_form = h2hForms.away_form;
        }
      }
      if (row.status === "PENDING" && allowedStatuses.has(short) && Number.isInteger(home) && Number.isInteger(away)) {
        const won = evaluate(row.prediction_selection, home, away);
        if (won !== null) {
          patch.final_home_score = home;
          patch.final_away_score = away;
          patch.status = won ? "WON" : "LOST";
          patch.result_updated_at = new Date().toISOString();
          settled++;
        }
      } else if (row.status === "PENDING" && ["CANC", "ABD", "AWD", "WO"].includes(short)) {
        patch.status = "VOID";
        patch.result_updated_at = new Date().toISOString();
        settled++;
      }
      const { error } = await supabase.from("daily_predictions").update(patch).eq("id", row.id).eq("source", "api_football");
      if (error) throw error;
      updated++;
    }

    // Keep exactly the latest seven Lagos calendar days of settled Daily Analysis results.
    // This applies only to Daily Analysis rows; Premium History is stored separately.
    const retentionFloor = lagosDate(-6);
    const { error: retentionError } = await supabase
      .from("daily_predictions")
      .delete()
      .lt("match_date", retentionFloor)
      .in("status", ["WON", "LOST", "VOID"]);
    if (retentionError) throw retentionError;

    return json({ success: true, dates, inserted, updated, settled, skipped, failures, retention_floor: retentionFloor, apiKeyPresent: true });
  } catch (error) {
    console.error("Daily Analysis sync failed:", error instanceof Error ? error.message : "Unknown error");
    return json({ error: error instanceof Error ? error.message : "Daily sync failed" }, 500);
  }
});

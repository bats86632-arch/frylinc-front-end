import { ApiKeyRecord } from "../types";
import { exportDocHtml } from "./docExport";

export const buildApiKeyDocHtml = (
  apiKey: ApiKeyRecord,
  orgName: string,
  actualKey?: string
): string => {
  const baseUrl = import.meta.env.VITE_API_BASE_URL || "https://asia-south2-fyrlinc-project.cloudfunctions.net/api";
  const finalActualKey = actualKey || apiKey.key;
  const displayedKey = finalActualKey || `YOUR_SECRET_API_KEY (Ending in ${apiKey.last4})`;
  const branchScope =
    apiKey.branchIds && apiKey.branchIds.length > 0
      ? apiKey.branchIds.join(", ")
      : "All Branches within Organization";

  return `
    <div class="doc-root" style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1f2937; background-color: #ffffff; line-height: 1.55; font-size: 12px; box-sizing: border-box;">
      <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; border-bottom: 2px solid #e5e7eb; padding-bottom: 12px; margin-bottom: 20px;">
        <h1 style="font-size: 22px; color: #dc2626; margin: 0; font-weight: bold;">Fyrlinc REST API Integration Manual</h1>
        <span style="background: #fef2f2; color: #dc2626; padding: 4px 10px; border-radius: 9999px; font-weight: 600; font-size: 10px; border: 1px solid #fecaca;">REST API v1</span>
      </div>

      <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin-bottom: 20px;">
        <p style="margin: 0 0 8px 0;"><strong style="color: #4b5563;">Organization:</strong> ${orgName}</p>
        <p style="margin: 0 0 8px 0;"><strong style="color: #4b5563;">Branch Scope:</strong> ${branchScope}</p>
        <p style="margin: 0 0 8px 0;"><strong style="color: #4b5563;">Key Label:</strong> ${apiKey.label}</p>
        <p style="margin: 0 0 8px 0;"><strong style="color: #4b5563;">Base URL:</strong> <code style="font-family: monospace; color: #1d4ed8; word-break: break-all;">${baseUrl}</code></p>
        <p style="margin: 0;"><strong style="color: #4b5563;">API Key:</strong> <span style="font-family: monospace; word-break: break-all;">${displayedKey}</span></p>
      </div>

      ${finalActualKey ? `
      <div style="background: #fee2e2; border: 1px solid #f87171; border-radius: 8px; padding: 14px; margin-bottom: 24px; color: #991b1b;">
        <strong style="display: block; margin-bottom: 6px;">YOUR SECRET API KEY (DO NOT SHARE):</strong>
        <code style="background: transparent; color: #991b1b; font-size: 13px; font-family: 'Courier New', Courier, monospace; word-break: break-all; display: block;">${finalActualKey}</code>
      </div>
      ` : ""}

      <h2 style="font-size: 16px; margin-top: 24px; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px; color: #111827; font-weight: bold;">1. Authentication & Tenant Scope</h2>
      <p style="margin-bottom: 8px;">Authenticate every request using the <code style="background: #f1f5f9; color: #0f172a; padding: 2px 5px; border-radius: 4px; font-family: monospace;">x-api-key</code> header (or <code style="background: #f1f5f9; color: #0f172a; padding: 2px 5px; border-radius: 4px; font-family: monospace;">Authorization: ApiKey &lt;key&gt;</code>).</p>
      <p style="margin-bottom: 8px;"><strong>Strict Organization Lock:</strong> Keys issued to an organization are enforced server-side. Reads, commands, panel creation, and notification actions outside your assigned company or branches return <code style="font-family: monospace;">403 Forbidden</code>.</p>
      <pre style="background: #1e293b; color: #f8fafc; padding: 12px; border-radius: 8px; font-family: monospace; font-size: 11px; line-height: 1.45; margin-bottom: 20px; white-space: pre-wrap; word-break: break-word;"><code>x-api-key: ${displayedKey}
Content-Type: application/json</code></pre>

      <h2 style="font-size: 16px; margin-top: 24px; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px; color: #111827; font-weight: bold;">2. Output Format & Zone State Reference</h2>
      <p style="margin-bottom: 8px;">API key calls return clean, zone-wise JSON objects without raw internal fields, plus the original hardware <code style="font-family: monospace;">rawString</code> for auditability.</p>

      <strong style="color: #374151; display: block; margin-top: 12px; margin-bottom: 6px;">GET /panels/:serial Output Format:</strong>
      <pre style="background: #1e293b; color: #f8fafc; padding: 12px; border-radius: 8px; font-family: monospace; font-size: 11px; line-height: 1.45; margin-bottom: 16px; white-space: pre-wrap; word-break: break-word;"><code>{
  "serial": "219111",
  "name": "Main Warehouse Panel",
  "panelType": "Fire Alarm",
  "companyId": "${apiKey.companyId || "comp_123"}",
  "branchId": "branch_north_facility",
  "online": true,
  "alarm": true,
  "zones": {
    // Standard zones (zone1..zone8) possible outputs per zone:
    // "NORMAL"      -> Healthy / circuit closed standby
    // "FIRE_ALARM"  -> Active fire alarm ("ALARM" on Security panels)
    // "FAULT_SHORT" -> Short circuit fault across conductors
    // "FAULT_OPEN"  -> Broken wire / open circuit fault
    // "ISOLATE"     -> Zone manually bypassed / isolated
    // "OFFLINE"     -> Uninitialized or disconnected
    "zone1": "NORMAL",
    "zone2": "FIRE_ALARM",
    "zone3": "FAULT_SHORT",
    "zone4": "FAULT_OPEN",
    "zone5": "ISOLATE",
    "zone6": "NORMAL",
    "zone7": "NORMAL",
    "zone8": "OFFLINE",

    // Special hardware zones at the end ("NORMAL" | "TRIGGERED" | "OFFLINE"):
    // Fire Alarm special zones:
    "earthFault": "NORMAL",  // Earthing / ground leakage fault
    "evacuate": "NORMAL",    // Manual Evacuate (EVA) trigger active
    "lowBattery": "NORMAL"   // Backup battery voltage low
    // Security panels instead emit: "tamper", "sirenCut", "evacuate", "lowBattery", "nightZone"
  },
  "rawString": "219111$1$2$3$4$5$1$1$0",
  "updatedAt": "2026-11-26T15:20:00.000Z"
}</code></pre>

      <div class="doc-table-wrap">
        <table style="width: 100%; border-collapse: collapse; font-size: 11px; border: 1px solid #e5e7eb; min-width: 460px;">
          <thead>
            <tr style="background: #f1f5f9; text-align: left;">
              <th style="padding: 7px; border: 1px solid #e5e7eb;">Zone Output</th>
              <th style="padding: 7px; border: 1px solid #e5e7eb;">Applies To</th>
              <th style="padding: 7px; border: 1px solid #e5e7eb;">Meaning</th>
            </tr>
          </thead>
          <tbody>
            <tr><td style="padding: 6px; border: 1px solid #e5e7eb; font-family: monospace; color: #166534; font-weight: 600;">NORMAL</td><td style="padding: 6px; border: 1px solid #e5e7eb;">All zones</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Circuit closed, standby mode.</td></tr>
            <tr style="background: #fef2f2;"><td style="padding: 6px; border: 1px solid #e5e7eb; font-family: monospace; color: #dc2626; font-weight: 700;">FIRE_ALARM / ALARM</td><td style="padding: 6px; border: 1px solid #e5e7eb;">zone1–zone8</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Fire sensor / manual call point triggered ("ALARM" on Security).</td></tr>
            <tr><td style="padding: 6px; border: 1px solid #e5e7eb; font-family: monospace; color: #d97706; font-weight: 600;">FAULT_SHORT</td><td style="padding: 6px; border: 1px solid #e5e7eb;">zone1–zone8</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Short circuit detected on zone line.</td></tr>
            <tr><td style="padding: 6px; border: 1px solid #e5e7eb; font-family: monospace; color: #d97706; font-weight: 600;">FAULT_OPEN</td><td style="padding: 6px; border: 1px solid #e5e7eb;">zone1–zone8</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Open circuit / wire break detected.</td></tr>
            <tr><td style="padding: 6px; border: 1px solid #e5e7eb; font-family: monospace; color: #4b5563; font-weight: 600;">ISOLATE</td><td style="padding: 6px; border: 1px solid #e5e7eb;">zone1–zone8</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Zone disabled / isolated for maintenance.</td></tr>
            <tr><td style="padding: 6px; border: 1px solid #e5e7eb; font-family: monospace; color: #6b7280; font-weight: 600;">OFFLINE</td><td style="padding: 6px; border: 1px solid #e5e7eb;">All zones</td><td style="padding: 6px; border: 1px solid #e5e7eb;">No telemetry yet or panel disconnected.</td></tr>
            <tr style="background: #f8fafc;"><td style="padding: 6px; border: 1px solid #e5e7eb; font-family: monospace; color: #4338ca; font-weight: 600;">TRIGGERED</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Special zones</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Active state on earthFault, evacuate, lowBattery, tamper, sirenCut, nightZone.</td></tr>
          </tbody>
        </table>
      </div>

      <div style="page-break-before: always;"></div>

      <h2 style="font-size: 16px; margin-top: 24px; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px; color: #111827; font-weight: bold;">3. Hardware Commands Reference (POST /panels/:serial/commands)</h2>
      <p style="margin-bottom: 8px;">Queue remote commands to a connected panel. The gateway dispatches commands via MQTT to the hardware and records status + acknowledgements.</p>

      <div class="doc-table-wrap">
        <table style="width: 100%; border-collapse: collapse; font-size: 11px; border: 1px solid #e5e7eb; min-width: 460px;">
          <thead>
            <tr style="background: #f1f5f9; text-align: left;">
              <th style="padding: 7px; border: 1px solid #e5e7eb;">Command String</th>
              <th style="padding: 7px; border: 1px solid #e5e7eb;">Action</th>
              <th style="padding: 7px; border: 1px solid #e5e7eb;">Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr><td style="padding: 6px; border: 1px solid #e5e7eb; font-family: monospace; font-weight: 700;">ARM</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Trigger global fire alarm / arm night zone</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Triggers ALARM_TRIGGERED webhook.</td></tr>
            <tr><td style="padding: 6px; border: 1px solid #e5e7eb; font-family: monospace; font-weight: 700;">ZONE OFF</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Silence sounder &amp; reset all zones to NORMAL</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Triggers ALARM_RESOLVED webhook.</td></tr>
            <tr><td style="padding: 6px; border: 1px solid #e5e7eb; font-family: monospace; font-weight: 700;">EVA / EVAC</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Trigger emergency evacuation siren</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Allowed on all Fire &amp; Security panels.</td></tr>
            <tr><td style="padding: 6px; border: 1px solid #e5e7eb; font-family: monospace; font-weight: 700;">RESET 1 .. RESET 8</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Reset an individual zone number</td><td style="padding: 6px; border: 1px solid #e5e7eb;">When enabled in panel allowedCommands.</td></tr>
            <tr><td style="padding: 6px; border: 1px solid #e5e7eb; font-family: monospace; font-weight: 700;">ISO1 .. ISO8</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Toggle isolation on zone 1–8</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Available on panels on gateway 136.66.72.191.</td></tr>
            <tr><td style="padding: 6px; border: 1px solid #e5e7eb; font-family: monospace; font-weight: 700;">MOB=01=+919876543210</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Program GSM alert contact (slots 01–09)</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Phone must match 8–15 digits or + prefix.</td></tr>
          </tbody>
        </table>
      </div>

      <strong style="color: #374151; display: block; margin-bottom: 6px;">Sample Command Requests &amp; Responses:</strong>
      <pre style="background: #1e293b; color: #f8fafc; padding: 12px; border-radius: 8px; font-family: monospace; font-size: 11px; line-height: 1.45; margin-bottom: 16px; white-space: pre-wrap; word-break: break-word;"><code># 1. Silence / Reset Panel
curl -X POST "${baseUrl}/panels/219111/commands" \\
  -H "x-api-key: ${displayedKey}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "command": "ZONE OFF",
    "txMode": "plain"        // Optional: "plain" (default) or "framed"
  }'

# 2. Trigger Evacuation
curl -X POST "${baseUrl}/panels/219111/commands" \\
  -H "x-api-key: ${displayedKey}" \\
  -H "Content-Type: application/json" \\
  -d '{ "command": "EVA" }'

# 3. Isolate Zone 3
curl -X POST "${baseUrl}/panels/219111/commands" \\
  -H "x-api-key: ${displayedKey}" \\
  -H "Content-Type: application/json" \\
  -d '{ "command": "ISO3" }'

# 4. Program Mobile Alert Slot 01
curl -X POST "${baseUrl}/panels/219111/commands" \\
  -H "x-api-key: ${displayedKey}" \\
  -H "Content-Type: application/json" \\
  -d '{ "command": "MOB=01=+919876543210" }'

// Response (HTTP 202 Accepted)
{ "ok": true, "serial": "219111", "commandId": "cmd_9a8b7c6d5e", "status": "queued" }</code></pre>

      <h2 style="font-size: 16px; margin-top: 24px; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px; color: #111827; font-weight: bold;">4. Complete Endpoints &amp; Payload Catalog</h2>

      <h3 style="font-size: 13px; margin-top: 14px; color: #374151; font-weight: bold;">A. Panels CRUD</h3>
      <pre style="background: #1e293b; color: #f8fafc; padding: 12px; border-radius: 8px; font-family: monospace; font-size: 11px; line-height: 1.45; margin-bottom: 14px; white-space: pre-wrap; word-break: break-word;"><code># List all scoped panels (limit up to 500)
curl -X GET "${baseUrl}/panels?limit=200" -H "x-api-key: ${displayedKey}"
// Output: { "panels": [ { "serial": "219111", "alarm": false, "zones": { ... } } ], "nextPageToken": "219111" }

# Register / provision a panel
curl -X POST "${baseUrl}/panels" -H "x-api-key: ${displayedKey}" -H "Content-Type: application/json" \\
  -d '{ "serial": "219112", "name": "Basement Panel", "branchId": "branch_01", "zoneCount": 8, "panelType": "Fire Alarm" }'
// Output (201): { "ok": true, "serial": "219112" }

# Update panel details / zone names / emergency numbers
curl -X PATCH "${baseUrl}/panels/219111" -H "x-api-key: ${displayedKey}" -H "Content-Type: application/json" \\
  -d '{ "name": "Warehouse East", "zoneNames": { "0": "Loading Bay", "1": "Server Room" }, "enabled": true }'
// Output: { "ok": true, "serial": "219111" }

# Resolve single zone alarm (0-based zoneIndex 0..7)
curl -X PATCH "${baseUrl}/panels/219111/zones/1/resolve" -H "x-api-key: ${displayedKey}"
// Output: { "ok": true, "serial": "219111", "zoneIndex": 1, "alarm": false }

# Delete panel
curl -X DELETE "${baseUrl}/panels/219112" -H "x-api-key: ${displayedKey}"
// Output: { "ok": true, "serial": "219112", "deleted": true }</code></pre>

      <h3 style="font-size: 13px; margin-top: 14px; color: #374151; font-weight: bold;">B. Events, Branches, Audit Logs &amp; Health</h3>
      <pre style="background: #1e293b; color: #f8fafc; padding: 12px; border-radius: 8px; font-family: monospace; font-size: 11px; line-height: 1.45; margin-bottom: 14px; white-space: pre-wrap; word-break: break-word;"><code># Panel Event History (limit up to 200)
curl -X GET "${baseUrl}/panels/219111/events?limit=50" -H "x-api-key: ${displayedKey}"
// Possible event types:
{
  "events": [
    { "id": "e1", "type": "alarm", "serial": "219111", "zone": "zone2", "timestamp": "2026-11-26T15:00:00.000Z" },
    { "id": "e2", "type": "fault", "serial": "219111", "zone": "zone4", "faultType": "open", "timestamp": "2026-11-26T15:01:00.000Z" }, // "short" | "open" | "isolate"
    { "id": "e3", "type": "clear", "serial": "219111", "zone": "zone2", "timestamp": "2026-11-26T15:02:00.000Z" },
    { "id": "e4", "type": "command_ack", "serial": "219111", "command": "ZONE OFF", "ackPayload": "OK", "timestamp": "2026-11-26T15:02:01.000Z" },
    { "id": "e5", "type": "status", "serial": "219111", "zones": { "zone1": "NORMAL" }, "rawString": "219111$1$1$1$1$1$1$1$1", "timestamp": "2026-11-26T15:03:00.000Z" }
  ]
}

# List authorized branches
curl -X GET "${baseUrl}/branches" -H "x-api-key: ${displayedKey}"

# Audit logs (supports ?branchId=&panelId=&action=&from=&to=&limit=100)
curl -X GET "${baseUrl}/audit-logs?limit=50" -H "x-api-key: ${displayedKey}"

# Branch health systems (systemType: "fire" | "security" | "gsm" | "access_control" | "cctv")
curl -X GET "${baseUrl}/health/branch_01" -H "x-api-key: ${displayedKey}"
curl -X GET "${baseUrl}/health/branch_01/logs" -H "x-api-key: ${displayedKey}"

# Alert banner notification endpoints
curl -X POST "${baseUrl}/panels/219111/notifications/seen" -H "x-api-key: ${displayedKey}"
curl -X POST "${baseUrl}/panels/219111/notifications/clear" -H "x-api-key: ${displayedKey}"</code></pre>

      <div style="page-break-before: always;"></div>

      <h2 style="font-size: 16px; margin-top: 24px; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px; color: #111827; font-weight: bold;">5. Code Examples &amp; Real-Time Behavior</h2>

      <div style="background: #f0fdf4; border: 1px solid #86efac; border-radius: 8px; padding: 12px; margin-bottom: 14px;">
        <p style="margin: 0; color: #15803d; font-size: 12px;">
          <strong>Update Speed:</strong> Fire alarms, faults, and zone clears bypass throttling and update in <strong>&lt; 1–2 seconds</strong>. Steady normal heartbeats update every <strong>30 seconds</strong>. For push alerts without polling, configure a Real-Time Webhook under Settings → Webhooks.
        </p>
      </div>

      <strong style="color: #374151; display: block; margin-bottom: 4px;">Node.js (fetch) Example:</strong>
      <pre style="background: #1e293b; color: #f8fafc; padding: 12px; border-radius: 8px; font-family: monospace; font-size: 11px; line-height: 1.45; margin-bottom: 14px; white-space: pre-wrap; word-break: break-word;"><code>const BASE = "${baseUrl}";
const HEADERS = { "x-api-key": "${displayedKey}", "Content-Type": "application/json" };

// Check all panels & detect active alarms/faults
const res = await fetch(\`\${BASE}/panels\`, { headers: HEADERS });
const { panels } = await res.json();

for (const panel of panels) {
  if (panel.alarm) {
    console.log("ALARM on", panel.serial, panel.zones);
  }
  if (panel.zones.earthFault === "TRIGGERED") {
    console.log("Earth fault detected on", panel.serial);
  }
}

// Send ZONE OFF command
await fetch(\`\${BASE}/panels/219111/commands\`, {
  method: "POST",
  headers: HEADERS,
  body: JSON.stringify({ command: "ZONE OFF" })
});</code></pre>

      <strong style="color: #374151; display: block; margin-bottom: 4px;">Python (requests) Example:</strong>
      <pre style="background: #1e293b; color: #f8fafc; padding: 12px; border-radius: 8px; font-family: monospace; font-size: 11px; line-height: 1.45; margin-bottom: 14px; white-space: pre-wrap; word-break: break-word;"><code>import requests

BASE = "${baseUrl}"
HEADERS = {"x-api-key": "${displayedKey}", "Content-Type": "application/json"}

panel = requests.get(f"{BASE}/panels/219111", headers=HEADERS, timeout=10).json()
for zone_name, state in panel["zones"].items():
    if state != "NORMAL":
        print(f"{panel['serial']} -> {zone_name}: {state}")</code></pre>

      <strong style="color: #374151; display: block; margin-bottom: 6px;">HTTP Response Codes:</strong>
      <div class="doc-table-wrap">
        <table style="width: 100%; border-collapse: collapse; font-size: 11px; border: 1px solid #e5e7eb; min-width: 400px;">
          <thead>
            <tr style="background: #f1f5f9; text-align: left;">
              <th style="padding: 6px; border: 1px solid #e5e7eb;">Status</th>
              <th style="padding: 6px; border: 1px solid #e5e7eb;">Meaning</th>
            </tr>
          </thead>
          <tbody>
            <tr><td style="padding: 6px; border: 1px solid #e5e7eb; font-family: monospace;">200 / 201 / 202</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Success / Resource Created / Command Queued</td></tr>
            <tr><td style="padding: 6px; border: 1px solid #e5e7eb; font-family: monospace;">400</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Invalid serial, unsupported command, or malformed body</td></tr>
            <tr><td style="padding: 6px; border: 1px solid #e5e7eb; font-family: monospace;">401</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Missing, disabled, expired, or invalid API key</td></tr>
            <tr><td style="padding: 6px; border: 1px solid #e5e7eb; font-family: monospace;">403</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Access denied outside authorized organization or branches</td></tr>
            <tr><td style="padding: 6px; border: 1px solid #e5e7eb; font-family: monospace;">404</td><td style="padding: 6px; border: 1px solid #e5e7eb;">Panel or resource not found</td></tr>
          </tbody>
        </table>
      </div>

      <div style="margin-top: 32px; font-size: 11px; color: #9ca3af; text-align: center; border-top: 1px solid #e5e7eb; padding-top: 12px;">
        Generated on ${new Date().toLocaleString()} for ${orgName}. Confidential.
      </div>
    </div>
  `;
};

export const generateApiKeyDoc = (apiKey: ApiKeyRecord, orgName: string, actualKey?: string) => {
  if (typeof window === "undefined") {
    return;
  }

  const safeLabel = (apiKey.label || apiKey.id || "Key").replace(/\s+/g, "_");
  const title = `Fyrlinc_API_Manual_${safeLabel}_${apiKey.last4 || ""}`;
  const htmlContent = buildApiKeyDocHtml(apiKey, orgName, actualKey);

  void exportDocHtml({
    htmlContent,
    pdfFilename: `${title}.pdf`,
    title,
  });
};

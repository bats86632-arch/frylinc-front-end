import { ApiKeyRecord } from "../types";
import { DOC_SHARED_STYLES, escapeDocHtml, exportDocHtml } from "./docExport";

export const buildApiKeyDocHtml = (
  apiKey: ApiKeyRecord,
  orgName: string,
  actualKey?: string
): string => {
  const baseUrl =
    import.meta.env.VITE_API_BASE_URL ||
    "https://asia-south2-fyrlinc-project.cloudfunctions.net/api";
  const finalActualKey = actualKey || apiKey.key;
  const displayedKey =
    finalActualKey || `YOUR_SECRET_API_KEY (Ending in ${apiKey.last4})`;
  const safeOrg = escapeDocHtml(orgName);
  const safeLabel = escapeDocHtml(apiKey.label || apiKey.id || "API Key");
  const safeBaseUrl = escapeDocHtml(baseUrl);
  const safeDisplayedKey = escapeDocHtml(displayedKey);
  const safeCompanyId = escapeDocHtml(apiKey.companyId || "comp_123");
  const branchScope =
    apiKey.branchIds && apiKey.branchIds.length > 0
      ? escapeDocHtml(apiKey.branchIds.join(", "))
      : "All Branches within Organization";
  const docDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const runningHeader = (pageLabel: string, isRepeat = false) => `
    <div class="doc-running-bar${isRepeat ? " doc-running-repeat" : ""}">
      <div class="doc-running-left">
        <span class="doc-running-pill"></span>
        <span>FYRLINC API REFERENCE</span>
      </div>
      <span>${escapeDocHtml(pageLabel)}</span>
    </div>`;

  return `
    <style>${DOC_SHARED_STYLES}</style>
    <div class="doc-root">
      <!-- PAGE 1: COVER -->
      <header class="doc-cover">
        <div class="doc-cover-rail"></div>
        <div class="doc-cover-ring1"></div>
        <div class="doc-cover-ring2"></div>
        <div class="doc-cover-main">
          <p class="doc-cover-eyebrow">DEVELOPER DOCUMENTATION / REST API v1</p>
          <h1 class="doc-cover-title">Fyrlinc REST API Integration Manual</h1>
          <p class="doc-cover-subtitle">
            Scoped HTTP endpoints, zone-wise telemetry schemas, remote panel commands, and runnable client examples.
          </p>
          <hr class="doc-cover-rule" />
          <div class="doc-cover-meta">
            <div class="doc-cover-meta-item">
              <p class="doc-cover-meta-label">Organization</p>
              <p class="doc-cover-meta-value">${safeOrg}</p>
            </div>
            <div class="doc-cover-meta-item">
              <p class="doc-cover-meta-label">Branch Scope</p>
              <p class="doc-cover-meta-value">${branchScope}</p>
            </div>
            <div class="doc-cover-meta-item">
              <p class="doc-cover-meta-label">Credential Label</p>
              <p class="doc-cover-meta-value">${safeLabel} (•••• ${escapeDocHtml(apiKey.last4)})</p>
            </div>
          </div>
        </div>
        <div class="doc-cover-footer">
          <span>FYRLINC | API REFERENCE</span>
          <span>${escapeDocHtml(docDate)}</span>
        </div>
      </header>

      <main class="doc-body">
        <!-- PAGE 2: CREDENTIALS, CONTENTS & AUTH -->
        <div class="doc-page-break"></div>
        <div class="doc-page">
          ${runningHeader(`${safeLabel} · Page 2`)}

          ${
            finalActualKey
              ? `
          <div class="doc-secret-alert">
            <span class="doc-secret-title">Provisioned API Key (Store Securely)</span>
            <code class="doc-secret-value">${escapeDocHtml(finalActualKey)}</code>
          </div>`
              : ""
          }

          <div class="doc-table-wrap">
            <table class="doc-kv-table">
              <tbody>
                <tr><th>Base URL</th><td><code>${safeBaseUrl}</code></td></tr>
                <tr><th>API Key Header</th><td><code>x-api-key: ${safeDisplayedKey}</code></td></tr>
                <tr><th>Role</th><td><code>${escapeDocHtml(apiKey.role || "system_integrator")}</code></td></tr>
                <tr><th>Branch Scope</th><td>${branchScope}</td></tr>
              </tbody>
            </table>
          </div>

          <h2 class="doc-contents-title">Contents</h2>
          <div class="doc-contents-grid">
            <a href="#sec-auth" class="doc-contents-cell is-tinted"><span class="doc-contents-num">01</span><span class="doc-contents-label">Authentication &amp; Scope</span></a>
            <a href="#sec-commands" class="doc-contents-cell is-tinted"><span class="doc-contents-num">05</span><span class="doc-contents-label">Hardware Commands</span></a>
            <a href="#sec-endpoints" class="doc-contents-cell"><span class="doc-contents-num">02</span><span class="doc-contents-label">Endpoint Index</span></a>
            <a href="#sec-panels" class="doc-contents-cell"><span class="doc-contents-num">06</span><span class="doc-contents-label">Panels CRUD &amp; Events</span></a>
            <a href="#sec-notify" class="doc-contents-cell is-tinted"><span class="doc-contents-num">03</span><span class="doc-contents-label">Latency &amp; Notifications</span></a>
            <a href="#sec-code" class="doc-contents-cell is-tinted"><span class="doc-contents-num">07</span><span class="doc-contents-label">Code Examples</span></a>
            <a href="#sec-zones" class="doc-contents-cell"><span class="doc-contents-num">04</span><span class="doc-contents-label">Output Format &amp; Zones</span></a>
            <a href="#sec-errors" class="doc-contents-cell"><span class="doc-contents-num">08</span><span class="doc-contents-label">HTTP Status Codes</span></a>
          </div>

          <section id="sec-auth" class="doc-section">
            <h2 class="doc-h2"><span class="doc-h2-num">01</span>Authentication &amp; Tenant Scope</h2>
            <p class="doc-lead">
              Include the <code class="doc-inline-code">x-api-key</code> header (or <code class="doc-inline-code">Authorization: ApiKey &lt;key&gt;</code>) on all requests. Access outside your assigned organization or branches returns <code class="doc-inline-code">403 Forbidden</code>.
            </p>
            <div class="doc-code-wrap">
              <div class="doc-code-header"><span>HTTP Headers</span><span>Required</span></div>
              <pre class="doc-code"><code>x-api-key: ${safeDisplayedKey}
Content-Type: application/json</code></pre>
            </div>
          </section>
        </div>

        <!-- PAGE 3: ENDPOINT INDEX + LATENCY & NOTIFICATIONS -->
        <div class="doc-page-break"></div>
        <div class="doc-page">
          ${runningHeader(`${safeLabel} · Page 3`, true)}

          <section id="sec-endpoints" class="doc-section">
            <h2 class="doc-h2"><span class="doc-h2-num">02</span>Endpoint Index</h2>
            <div class="doc-table-wrap">
              <table class="doc-navy-table">
                <thead>
                  <tr><th>Method</th><th>Endpoint</th><th>Action</th></tr>
                </thead>
                <tbody>
                  <tr><td><code>GET</code></td><td><code>/health</code></td><td>API service availability check (no auth required)</td></tr>
                  <tr><td><code>GET</code></td><td><code>/me</code></td><td>Inspect key role, companyId, and branch assignments</td></tr>
                  <tr><td><code>GET</code></td><td><code>/panels</code></td><td>List authorized panels</td></tr>
                  <tr><td><code>GET</code></td><td><code>/panels/:serial</code></td><td>Read single panel zone-wise state</td></tr>
                  <tr><td><code>POST</code></td><td><code>/panels</code></td><td>Provision panel within scope</td></tr>
                  <tr><td><code>PATCH</code></td><td><code>/panels/:serial</code></td><td>Update panel name, zone names, or status</td></tr>
                  <tr><td><code>PATCH</code></td><td><code>/panels/:serial/zones/:zoneIndex/resolve</code></td><td>Clear zone alarm in cloud state</td></tr>
                  <tr><td><code>DELETE</code></td><td><code>/panels/:serial</code></td><td>Remove panel from scope</td></tr>
                  <tr><td><code>POST</code></td><td><code>/panels/:serial/commands</code></td><td>Dispatch MQTT hardware command</td></tr>
                  <tr><td><code>GET</code></td><td><code>/panels/:serial/events</code></td><td>Query historical alarm, fault, and command events</td></tr>
                  <tr><td><code>GET</code></td><td><code>/branches</code></td><td>List authorized branches</td></tr>
                  <tr><td><code>GET</code></td><td><code>/audit-logs</code></td><td>Query scoped audit trail</td></tr>
                  <tr><td><code>GET / PATCH</code></td><td><code>/health/:branchId</code></td><td>Read or update branch subsystem health</td></tr>
                </tbody>
              </table>
            </div>
          </section>

          <section id="sec-notify" class="doc-section">
            <h2 class="doc-h2"><span class="doc-h2-num">03</span>Telemetry Latency &amp; Notifications</h2>
            <div class="doc-callout">
              <strong>Telemetry Cadence:</strong> Alarms, faults, and zone clears bypass throttling and commit within <strong>&lt; 1–2 seconds</strong>. Steady standby heartbeats flush every <strong>30 seconds</strong>. Configure Real-Time Webhooks for instant HTTP push alerts.
            </div>
            <div class="doc-code-wrap">
              <div class="doc-code-header"><span>Notification State Endpoints</span><span>POST</span></div>
              <pre class="doc-code"><code>curl -X POST "${safeBaseUrl}/panels/219111/notifications/seen" -H "x-api-key: ${safeDisplayedKey}"
curl -X POST "${safeBaseUrl}/panels/219111/notifications/clear" -H "x-api-key: ${safeDisplayedKey}"
curl -X POST "${safeBaseUrl}/notifications/clear-all" -H "x-api-key: ${safeDisplayedKey}"</code></pre>
            </div>
          </section>
        </div>

        <!-- PAGE 4: OUTPUT FORMAT & ZONE STATES -->
        <div class="doc-page-break"></div>
        <div class="doc-page">
          ${runningHeader(`${safeLabel} · Page 4`, true)}

          <section id="sec-zones" class="doc-section">
            <h2 class="doc-h2"><span class="doc-h2-num">04</span>Output Format &amp; Zone States</h2>
            <p class="doc-lead">
              API key queries return clean zone-wise state objects plus the hardware <code class="doc-inline-code">rawString</code>.
            </p>
            <div class="doc-code-wrap">
              <div class="doc-code-header"><span>GET /panels/:serial</span><span>200 OK</span></div>
              <pre class="doc-code"><code>{
  "serial": "219111",
  "name": "Main Warehouse Panel",
  "panelType": "Fire Alarm",
  "companyId": "${safeCompanyId}",
  "branchId": "branch_north_facility",
  "online": true,
  "alarm": true,
  "zones": {
    "zone1": "NORMAL",
    "zone2": "FIRE_ALARM",
    "zone3": "FAULT_SHORT",
    "zone4": "FAULT_OPEN",
    "zone5": "ISOLATE",
    "zone6": "NORMAL",
    "zone7": "NORMAL",
    "zone8": "OFFLINE",
    "earthFault": "NORMAL",
    "evacuate": "NORMAL",
    "lowBattery": "NORMAL"
  },
  "rawString": "219111$1$2$3$4$5$1$1$0",
  "updatedAt": "2026-11-26T15:20:00.000Z"
}</code></pre>
            </div>
            <div class="doc-callout">
              <strong>Security Panels:</strong> Panels with <code class="doc-inline-code">panelType: "Security"</code> emit <code class="doc-inline-code">ALARM</code> on <code class="doc-inline-code">zone1–zone8</code> and replace fire special keys with <code class="doc-inline-code">tamper</code>, <code class="doc-inline-code">sirenCut</code>, <code class="doc-inline-code">evacuate</code>, <code class="doc-inline-code">lowBattery</code>, and <code class="doc-inline-code">nightZone</code>.
            </div>
            <div class="doc-table-wrap">
              <table class="doc-navy-table">
                <thead>
                  <tr><th>Zone Value</th><th>Applies To</th><th>Condition</th></tr>
                </thead>
                <tbody>
                  <tr><td><span class="doc-badge doc-badge-green">NORMAL</span></td><td>All zones</td><td>Circuit closed, healthy standby</td></tr>
                  <tr><td><span class="doc-badge doc-badge-red">FIRE_ALARM</span> / <span class="doc-badge doc-badge-red">ALARM</span></td><td>zone1–zone8</td><td>Active fire or security alarm trigger</td></tr>
                  <tr><td><span class="doc-badge doc-badge-amber">FAULT_SHORT</span></td><td>zone1–zone8</td><td>Short circuit across conductors</td></tr>
                  <tr><td><span class="doc-badge doc-badge-amber">FAULT_OPEN</span></td><td>zone1–zone8</td><td>Open circuit / broken wire</td></tr>
                  <tr><td><span class="doc-badge doc-badge-slate">ISOLATE</span></td><td>zone1–zone8</td><td>Zone manually bypassed / isolated</td></tr>
                  <tr><td><span class="doc-badge doc-badge-slate">OFFLINE</span></td><td>All zones</td><td>No telemetry or panel disconnected</td></tr>
                  <tr><td><span class="doc-badge doc-badge-indigo">TRIGGERED</span></td><td>Special zones</td><td>Active earthFault, evacuate, lowBattery, tamper, sirenCut, nightZone</td></tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <!-- PAGE 5: HARDWARE COMMANDS -->
        <div class="doc-page-break"></div>
        <div class="doc-page">
          ${runningHeader(`${safeLabel} · Page 5`, true)}

          <section id="sec-commands" class="doc-section">
            <h2 class="doc-h2"><span class="doc-h2-num">05</span>Hardware Commands (POST /panels/:serial/commands)</h2>
            <div class="doc-table-wrap">
              <table class="doc-navy-table">
                <thead>
                  <tr><th>Command String</th><th>Action</th><th>Notes</th></tr>
                </thead>
                <tbody>
                  <tr><td><code>ARM</code></td><td>Trigger global alarm / arm night zone</td><td>Dispatches ALARM_TRIGGERED webhook</td></tr>
                  <tr><td><code>ZONE OFF</code></td><td>Silence sounder &amp; reset all zones to NORMAL</td><td>Dispatches ALARM_RESOLVED webhook</td></tr>
                  <tr><td><code>EVA / EVAC</code></td><td>Trigger emergency evacuation siren</td><td>Allowed on Fire &amp; Security panels</td></tr>
                  <tr><td><code>RESET 1 .. RESET 8</code></td><td>Reset individual zone (1–8)</td><td>Requires inclusion in panel allowedCommands</td></tr>
                  <tr><td><code>ISO1 .. ISO8</code></td><td>Toggle zone isolation (1–8)</td><td>Supported on gateway 136.66.72.191</td></tr>
                  <tr><td><code>MOB=01=+919876543210</code></td><td>Program GSM alert number (slots 01–09)</td><td>8–15 digits with optional leading +</td></tr>
                </tbody>
              </table>
            </div>
            <div class="doc-code-wrap">
              <div class="doc-code-header"><span>cURL Command Examples</span><span>202 Accepted</span></div>
              <pre class="doc-code"><code># 1. Silence / Reset Panel
curl -X POST "${safeBaseUrl}/panels/219111/commands" \\
  -H "x-api-key: ${safeDisplayedKey}" \\
  -H "Content-Type: application/json" \\
  -d '{ "command": "ZONE OFF", "txMode": "plain" }'

# 2. Trigger Evacuation
curl -X POST "${safeBaseUrl}/panels/219111/commands" \\
  -H "x-api-key: ${safeDisplayedKey}" \\
  -H "Content-Type: application/json" \\
  -d '{ "command": "EVA" }'

# 3. Isolate Zone 3
curl -X POST "${safeBaseUrl}/panels/219111/commands" \\
  -H "x-api-key: ${safeDisplayedKey}" \\
  -H "Content-Type: application/json" \\
  -d '{ "command": "ISO3" }'

# 4. Program Mobile Alert Slot 01
curl -X POST "${safeBaseUrl}/panels/219111/commands" \\
  -H "x-api-key: ${safeDisplayedKey}" \\
  -H "Content-Type: application/json" \\
  -d '{ "command": "MOB=01=+919876543210" }'

// Response (HTTP 202 Accepted)
{ "ok": true, "serial": "219111", "commandId": "cmd_9a8b7c6d5e", "status": "queued" }</code></pre>
            </div>
            <div class="doc-callout">
              <strong>Command Queueing:</strong> HTTP <code class="doc-inline-code">202 Accepted</code> confirms MQTT dispatch queueing; hardware confirmation appears as a <code class="doc-inline-code">command_ack</code> event in <code class="doc-inline-code">GET /panels/:serial/events</code>.
            </div>
          </section>
        </div>

        <!-- PAGE 6: PANELS CRUD, EVENTS, BRANCHES, AUDIT & HEALTH -->
        <div class="doc-page-break"></div>
        <div class="doc-page">
          ${runningHeader(`${safeLabel} · Page 6`, true)}

          <section id="sec-panels" class="doc-section">
            <h2 class="doc-h2"><span class="doc-h2-num">06</span>Panels CRUD, Events &amp; Org Queries</h2>
            <div class="doc-code-wrap">
              <div class="doc-code-header"><span>Panels CRUD &amp; Zone Clear</span><span>REST</span></div>
              <pre class="doc-code"><code># List scoped panels (?limit=1..500, ?companyId= optional for global key)
curl -X GET "${safeBaseUrl}/panels?limit=200" -H "x-api-key: ${safeDisplayedKey}"

# Register / provision a panel
curl -X POST "${safeBaseUrl}/panels" -H "x-api-key: ${safeDisplayedKey}" -H "Content-Type: application/json" \\
  -d '{ "serial": "219112", "name": "Basement Panel", "branchId": "branch_01", "zoneCount": 8, "panelType": "Fire Alarm" }'

# Update panel metadata / zone labels
curl -X PATCH "${safeBaseUrl}/panels/219111" -H "x-api-key: ${safeDisplayedKey}" -H "Content-Type: application/json" \\
  -d '{ "name": "Warehouse East", "zoneNames": { "0": "Loading Bay", "1": "Server Room" }, "enabled": true }'

# Resolve single zone alarm (0-based zoneIndex 0..7)
curl -X PATCH "${safeBaseUrl}/panels/219111/zones/1/resolve" -H "x-api-key: ${safeDisplayedKey}"

# Delete panel
curl -X DELETE "${safeBaseUrl}/panels/219112" -H "x-api-key: ${safeDisplayedKey}"</code></pre>
            </div>

            <div class="doc-code-wrap">
              <div class="doc-code-header"><span>GET /panels/:serial/events &amp; Org Queries</span><span>200 OK</span></div>
              <pre class="doc-code"><code># Panel Event History (limit 1..200)
curl -X GET "${safeBaseUrl}/panels/219111/events?limit=50" -H "x-api-key: ${safeDisplayedKey}"
{
  "events": [
    { "id": "e1", "type": "alarm", "serial": "219111", "zone": "zone2", "timestamp": "2026-11-26T15:00:00.000Z" },
    { "id": "e2", "type": "fault", "serial": "219111", "zone": "zone4", "faultType": "open", "timestamp": "2026-11-26T15:01:00.000Z" },
    { "id": "e3", "type": "clear", "serial": "219111", "zone": "zone2", "timestamp": "2026-11-26T15:02:00.000Z" },
    { "id": "e4", "type": "command_ack", "serial": "219111", "command": "ZONE OFF", "ackPayload": "OK", "timestamp": "2026-11-26T15:02:01.000Z" }
  ]
}

# Token identity, branches, audit logs, and subsystem health
curl -X GET "${safeBaseUrl}/me" -H "x-api-key: ${safeDisplayedKey}"
curl -X GET "${safeBaseUrl}/branches" -H "x-api-key: ${safeDisplayedKey}"
curl -X GET "${safeBaseUrl}/audit-logs?limit=50" -H "x-api-key: ${safeDisplayedKey}"
curl -X GET "${safeBaseUrl}/health/branch_01" -H "x-api-key: ${safeDisplayedKey}"
curl -X GET "${safeBaseUrl}/health/branch_01/logs" -H "x-api-key: ${safeDisplayedKey}"</code></pre>
            </div>
          </section>
        </div>

        <!-- PAGE 7: CODE EXAMPLES & HTTP STATUS CODES -->
        <div class="doc-page-break"></div>
        <div class="doc-page">
          ${runningHeader(`${safeLabel} · Page 7`, true)}

          <section id="sec-code" class="doc-section">
            <h2 class="doc-h2"><span class="doc-h2-num">07</span>Code Examples</h2>
            <h3 class="doc-h3">Node.js (fetch)</h3>
            <div class="doc-code-wrap">
              <div class="doc-code-header"><span>JavaScript / Node 18+</span><span>fetch</span></div>
              <pre class="doc-code"><code>const BASE = "${safeBaseUrl}";
const HEADERS = { "x-api-key": "${safeDisplayedKey}", "Content-Type": "application/json" };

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

await fetch(\`\${BASE}/panels/219111/commands\`, {
  method: "POST",
  headers: HEADERS,
  body: JSON.stringify({ command: "ZONE OFF" })
});</code></pre>
            </div>

            <h3 class="doc-h3">Python (requests)</h3>
            <div class="doc-code-wrap">
              <div class="doc-code-header"><span>Python 3</span><span>requests</span></div>
              <pre class="doc-code"><code>import requests

BASE = "${safeBaseUrl}"
HEADERS = {"x-api-key": "${safeDisplayedKey}", "Content-Type": "application/json"}

panel = requests.get(f"{BASE}/panels/219111", headers=HEADERS, timeout=10).json()
for zone_name, state in panel["zones"].items():
    if state != "NORMAL":
        print(f"{panel['serial']} -&gt; {zone_name}: {state}")</code></pre>
            </div>
          </section>

          <section id="sec-errors" class="doc-section">
            <h2 class="doc-h2"><span class="doc-h2-num">08</span>HTTP Status Codes</h2>
            <div class="doc-table-wrap">
              <table class="doc-navy-table">
                <thead>
                  <tr><th>Status</th><th>Condition</th></tr>
                </thead>
                <tbody>
                  <tr><td><code>200 / 201 / 202</code></td><td>Read OK / Resource created / Hardware command queued</td></tr>
                  <tr><td><code>400</code></td><td>Invalid serial, unsupported command string, or malformed JSON body</td></tr>
                  <tr><td><code>401</code></td><td>Missing, revoked, expired, or invalid API key</td></tr>
                  <tr><td><code>403</code></td><td>Access denied outside authorized organization or branches</td></tr>
                  <tr><td><code>404</code></td><td>Panel, branch, or endpoint not found</td></tr>
                </tbody>
              </table>
            </div>
          </section>

          <div class="doc-docfooter">
            <span>${safeOrg} — Confidential</span>
            <span>Generated ${escapeDocHtml(new Date().toLocaleString())}</span>
          </div>
        </div>
      </main>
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

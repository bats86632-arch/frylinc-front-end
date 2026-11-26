import { WebhookRecord } from "../types";
import { DOC_SHARED_STYLES, escapeDocHtml, exportDocHtml } from "./docExport";

export const buildWebhookDocHtml = (
  webhook: WebhookRecord,
  orgName: string,
  actualSecret?: string
): string => {
  const finalSecret = actualSecret || webhook.secret;
  const displayedSecret = finalSecret || "whsec_••••••••••••••••••••••••";
  const eventsList =
    webhook.events && webhook.events.length > 0 ? webhook.events.join(", ") : "ALL";
  const branchScope =
    webhook.branchIds && webhook.branchIds.length > 0
      ? escapeDocHtml(webhook.branchIds.join(", "))
      : "All Branches within Organization";
  const safeOrg = escapeDocHtml(orgName);
  const safeUrl = escapeDocHtml(webhook.url);
  const safeWebhookId = escapeDocHtml(webhook.id);
  const safeSecret = escapeDocHtml(displayedSecret);
  const safeCompanyId = escapeDocHtml(webhook.companyId || "comp_123");
  const safeDesc = escapeDocHtml(webhook.description || webhook.id);
  const docDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const runningHeader = (pageLabel: string, isRepeat = false) => `
    <div class="doc-running-bar${isRepeat ? " doc-running-repeat" : ""}">
      <div class="doc-running-left">
        <span class="doc-running-pill"></span>
        <span>FYRLINC WEBHOOK REFERENCE</span>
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
          <p class="doc-cover-eyebrow">DEVELOPER DOCUMENTATION / REAL-TIME WEBHOOKS</p>
          <h1 class="doc-cover-title">Fyrlinc Webhook Integration Manual</h1>
          <p class="doc-cover-subtitle">
            HMAC-SHA256 signed event delivery headers, verification implementations, zone payload schemas, and retry backoff schedule.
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
              <p class="doc-cover-meta-label">Endpoint Subscription</p>
              <p class="doc-cover-meta-value">${safeDesc}</p>
            </div>
          </div>
        </div>
        <div class="doc-cover-footer">
          <span>FYRLINC | WEBHOOK REFERENCE</span>
          <span>${escapeDocHtml(docDate)}</span>
        </div>
      </header>

      <main class="doc-body">
        <!-- PAGE 2: CONFIGURATION, CONTENTS & HEADERS -->
        <div class="doc-page-break"></div>
        <div class="doc-page">
          ${runningHeader("REAL-TIME EVENT STREAM · Page 2")}

          <div class="doc-callout">
            <strong>Real-Time Push vs REST API Polling:</strong>
            Webhooks push signed HTTP POST payloads to your endpoint within milliseconds of panel state changes, eliminating scheduled polling requests.
          </div>

          <div class="doc-secret-alert">
            <span class="doc-secret-title">Webhook Signing Secret (HMAC-SHA256)</span>
            <code class="doc-secret-value">${safeSecret}</code>
          </div>

          <div class="doc-table-wrap">
            <table class="doc-kv-table">
              <tbody>
                <tr><th>Webhook ID</th><td><code>${safeWebhookId}</code></td></tr>
                <tr><th>Target Endpoint URL</th><td><code>${safeUrl}</code></td></tr>
                <tr><th>Subscribed Events</th><td><code>${escapeDocHtml(eventsList)}</code></td></tr>
                <tr><th>Branch Scope</th><td>${branchScope}</td></tr>
              </tbody>
            </table>
          </div>

          <h2 class="doc-contents-title">Contents</h2>
          <div class="doc-contents-grid">
            <a href="#wh-sec-1" class="doc-contents-cell is-tinted"><span class="doc-contents-num">01</span><span class="doc-contents-label">Delivery Headers &amp; Signatures</span></a>
            <a href="#wh-sec-3" class="doc-contents-cell is-tinted"><span class="doc-contents-num">03</span><span class="doc-contents-label">Event Payload Schemas</span></a>
            <a href="#wh-sec-2" class="doc-contents-cell"><span class="doc-contents-num">02</span><span class="doc-contents-label">Signature Verification Examples</span></a>
            <a href="#wh-sec-4" class="doc-contents-cell"><span class="doc-contents-num">04</span><span class="doc-contents-label">Retry Policy &amp; Comparison</span></a>
          </div>

          <section id="wh-sec-1" class="doc-section">
            <h2 class="doc-h2"><span class="doc-h2-num">01</span>Security &amp; Signature Verification</h2>
            <p class="doc-lead">
              Every delivery includes an <code class="doc-inline-code">x-fyrlinc-signature</code> HMAC-SHA256 hex digest computed over the raw UTF-8 JSON body, alongside <code class="doc-inline-code">x-fyrlinc-timestamp</code> for replay protection.
            </p>
            <div class="doc-code-wrap">
              <div class="doc-code-header"><span>Incoming HTTP Headers</span><span>POST</span></div>
              <pre class="doc-code"><code>Content-Type: application/json
User-Agent: Fyrlinc-Webhooks/1.0
x-fyrlinc-signature: &lt;hex HMAC-SHA256 of raw request body&gt;
x-fyrlinc-event: ALARM_TRIGGERED
x-fyrlinc-timestamp: 1787508492</code></pre>
            </div>
            <div class="doc-table-wrap">
              <table class="doc-navy-table">
                <thead>
                  <tr><th>Header</th><th>Purpose</th></tr>
                </thead>
                <tbody>
                  <tr><td><code>x-fyrlinc-signature</code></td><td>Lowercase hex HMAC-SHA256 signature verified with constant-time compare</td></tr>
                  <tr><td><code>x-fyrlinc-event</code></td><td>Delivered event identifier matching payload <code>event</code> field</td></tr>
                  <tr><td><code>x-fyrlinc-timestamp</code></td><td>Unix epoch seconds; reject deltas &gt; 300s to block replays</td></tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <!-- PAGE 3: VERIFICATION EXAMPLES (NODE & PYTHON) -->
        <div class="doc-page-break"></div>
        <div class="doc-page">
          ${runningHeader("SIGNATURE VERIFICATION · Page 3", true)}

          <section id="wh-sec-2" class="doc-section">
            <h2 class="doc-h2"><span class="doc-h2-num">02</span>Verification Code Examples</h2>

            <h3 class="doc-h3">Node.js / Express</h3>
            <div class="doc-code-wrap">
              <div class="doc-code-header"><span>Node.js</span><span>Express raw body</span></div>
              <pre class="doc-code"><code>const crypto = require('crypto');
const express = require('express');
const app = express();

app.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const signature = req.headers['x-fyrlinc-signature'];
  const timestamp = req.headers['x-fyrlinc-timestamp'];
  const event = req.headers['x-fyrlinc-event'];
  const secret = process.env.FYRLINC_WEBHOOK_SECRET || '${safeSecret}';

  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - parseInt(timestamp, 10)) > 300) {
    return res.status(400).send('Timestamp out of allowed window');
  }

  const computedSig = crypto.createHmac('sha256', secret).update(req.body).digest('hex');
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(computedSig))) {
    return res.status(401).send('Invalid signature');
  }

  const payload = JSON.parse(req.body.toString('utf8'));
  console.log('Received valid Fyrlinc event:', event, payload);
  res.status(200).json({ received: true });
});</code></pre>
            </div>

            <h3 class="doc-h3">Python / Flask</h3>
            <div class="doc-code-wrap">
              <div class="doc-code-header"><span>Python 3</span><span>Flask</span></div>
              <pre class="doc-code"><code>import hmac, hashlib, time
from flask import Flask, request, jsonify, abort

app = Flask(__name__)
SECRET = "${safeSecret}".encode('utf-8')

@app.route('/webhook', methods=['POST'])
def fyrlinc_webhook():
    sig = request.headers.get('x-fyrlinc-signature', '')
    timestamp = int(request.headers.get('x-fyrlinc-timestamp', 0))

    if abs(time.time() - timestamp) > 300:
        abort(400, "Timestamp expired")

    computed = hmac.new(SECRET, request.get_data(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(sig, computed):
        abort(401, "Invalid webhook signature")

    payload = request.get_json()
    event_type = request.headers.get('x-fyrlinc-event')
    print(f"Verified event: {event_type} - Serial: {payload.get('data', {}).get('serial')}")
    return jsonify({"status": "acknowledged"}), 200</code></pre>
            </div>
          </section>
        </div>

        <!-- PAGE 4: PHP VERIFICATION + ALARM_TRIGGERED -->
        <div class="doc-page-break"></div>
        <div class="doc-page">
          ${runningHeader("VERIFICATION & EVENTS · Page 4", true)}

          <h3 class="doc-h3">PHP</h3>
          <div class="doc-code-wrap">
            <div class="doc-code-header"><span>PHP</span><span>hash_hmac</span></div>
            <pre class="doc-code"><code>&lt;?php
$secret = '${safeSecret}';
$signature = $_SERVER['HTTP_X_FYRLINC_SIGNATURE'] ?? '';
$timestamp = intval($_SERVER['HTTP_X_FYRLINC_TIMESTAMP'] ?? 0);
$rawPayload = file_get_contents('php://input');

if (abs(time() - $timestamp) > 300) {
    http_response_code(400);
    exit('Timestamp expired');
}

$expected = hash_hmac('sha256', $rawPayload, $secret);
if (!hash_equals($signature, $expected)) {
    http_response_code(401);
    exit('Invalid signature');
}

$data = json_decode($rawPayload, true);
http_response_code(200);
echo json_encode(['received' => true]);</code></pre>
          </div>

          <section id="wh-sec-3" class="doc-section">
            <h2 class="doc-h2"><span class="doc-h2-num">03</span>Event Catalog: Alarm &amp; Fault Push</h2>

            <h3 class="doc-h3">ALARM_TRIGGERED (also FAULT_REPORTED / ZONE_UPDATE)</h3>
            <div class="doc-code-wrap">
              <div class="doc-code-header"><span>JSON Payload</span><span>Immediate Push</span></div>
              <pre class="doc-code"><code>{
  "id": "evt_9a4f2e08b17c",
  "event": "ALARM_TRIGGERED",
  "timestamp": "2026-11-26T13:55:04.123Z",
  "companyId": "${safeCompanyId}",
  "branchId": "branch_north_facility",
  "data": {
    "serial": "219111",
    "panelName": "Warehouse 4 Fire Panel",
    "panelType": "Fire Alarm",
    "alarm": true,
    "triggeredZones": ["zone2"],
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
    "rawString": "219111$1$2$3$4$5$1$1$0"
  }
}</code></pre>
            </div>
          </section>
        </div>

        <!-- PAGE 5: ALARM_RESOLVED & TELEMETRY_UPDATE -->
        <div class="doc-page-break"></div>
        <div class="doc-page">
          ${runningHeader("EVENT PAYLOADS · Page 5", true)}

          <h3 class="doc-h3">ALARM_RESOLVED</h3>
          <div class="doc-code-wrap">
            <div class="doc-code-header"><span>JSON Payload</span><span>Reset / ZONE OFF</span></div>
            <pre class="doc-code"><code>{
  "id": "evt_7c1d3a5e2f09",
  "event": "ALARM_RESOLVED",
  "timestamp": "2026-11-26T14:00:10.880Z",
  "companyId": "${safeCompanyId}",
  "branchId": "branch_north_facility",
  "data": {
    "serial": "219111",
    "panelName": "Warehouse 4 Fire Panel",
    "panelType": "Fire Alarm",
    "alarm": false,
    "triggeredZones": [],
    "zones": {
      "zone1": "NORMAL",
      "zone2": "NORMAL",
      "zone3": "NORMAL",
      "zone4": "NORMAL",
      "zone5": "NORMAL",
      "zone6": "NORMAL",
      "zone7": "NORMAL",
      "zone8": "NORMAL",
      "earthFault": "NORMAL",
      "evacuate": "NORMAL",
      "lowBattery": "NORMAL"
    },
    "rawString": "219111$1$1$1$1$1$1$1$1"
  }
}</code></pre>
          </div>

          <h3 class="doc-h3">TELEMETRY_UPDATE</h3>
          <div class="doc-code-wrap">
            <div class="doc-code-header"><span>JSON Payload</span><span>30s Heartbeat</span></div>
            <pre class="doc-code"><code>{
  "id": "evt_3d5a7b9c1e2f",
  "event": "TELEMETRY_UPDATE",
  "timestamp": "2026-11-26T14:05:00.000Z",
  "companyId": "${safeCompanyId}",
  "branchId": "branch_north_facility",
  "data": {
    "serial": "219111",
    "panelName": "Warehouse 4 Fire Panel",
    "panelType": "Fire Alarm",
    "alarm": false,
    "triggeredZones": [],
    "zones": {
      "zone1": "NORMAL",
      "zone2": "NORMAL",
      "earthFault": "NORMAL",
      "evacuate": "NORMAL",
      "lowBattery": "NORMAL"
    },
    "rawString": "219111$1$1$1$1$1$1$1$1"
  }
}</code></pre>
          </div>
        </div>

        <!-- PAGE 6: STATUS, PING, RETRY POLICY & COMPARISON -->
        <div class="doc-page-break"></div>
        <div class="doc-page">
          ${runningHeader("POLICY & COMPARISON · Page 6", true)}

          <h3 class="doc-h3">PANEL_STATUS_CHANGED &amp; test.ping</h3>
          <div class="doc-code-wrap">
            <div class="doc-code-header"><span>Status &amp; Ping Payloads</span><span>JSON</span></div>
            <pre class="doc-code"><code>// PANEL_STATUS_CHANGED
{
  "id": "evt_4b6c8d0e2f1a",
  "event": "PANEL_STATUS_CHANGED",
  "timestamp": "2026-11-26T14:06:30.000Z",
  "companyId": "${safeCompanyId}",
  "branchId": "branch_north_facility",
  "data": {
    "serial": "219111",
    "online": true,
    "lastSeen": "2026-11-26T14:06:29.000Z",
    "changes": { "ipAddress": "192.168.1.106" }
  }
}

// test.ping
{
  "id": "evt_test_7f8a9b",
  "event": "test.ping",
  "timestamp": "2026-11-26T14:07:00.000Z",
  "data": {
    "message": "Fyrlinc real-time webhook ping test",
    "serial": "TEST-PANEL-01",
    "status": "operational"
  }
}</code></pre>
          </div>

          <section id="wh-sec-4" class="doc-section">
            <h2 class="doc-h2"><span class="doc-h2-num">04</span>Delivery Policy &amp; Comparison</h2>
            <div class="doc-table-wrap">
              <table class="doc-kv-table">
                <tbody>
                  <tr><th>ACK Timeout</th><td>Return HTTP <code>200–299</code> within <strong>5 seconds</strong>; process downstream workflows asynchronously.</td></tr>
                  <tr><th>Retry Backoff</th><td>5 attempts: <code>0s</code>, <code>+15s</code>, <code>+1m</code>, <code>+5m</code>, <code>+15m</code>.</td></tr>
                  <tr><th>Idempotency</th><td>Deduplicate deliveries using the payload <code>id</code> field.</td></tr>
                </tbody>
              </table>
            </div>

            <div class="doc-table-wrap">
              <table class="doc-navy-table">
                <thead>
                  <tr><th>Capability</th><th>Webhooks (Push)</th><th>REST API (x-api-key)</th></tr>
                </thead>
                <tbody>
                  <tr><td><strong>Delivery Model</strong></td><td>Automatic event-driven HTTP POST</td><td>Client-initiated GET / POST polling</td></tr>
                  <tr><td><strong>Alarm Latency</strong></td><td>Immediate (&lt; 500ms)</td><td>Bound by polling interval</td></tr>
                  <tr><td><strong>Primary Use Case</strong></td><td>Alarms, faults, clearances, live telemetry</td><td>Inventory queries, audits, command dispatch</td></tr>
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

export const generateWebhookDoc = (webhook: WebhookRecord, orgName: string, actualSecret?: string) => {
  if (typeof window === "undefined") {
    return;
  }

  const title = `Fyrlinc_Webhook_Manual_${(webhook.description || webhook.id).replace(/\s+/g, "_")}`;
  const htmlContent = buildWebhookDocHtml(webhook, orgName, actualSecret);

  void exportDocHtml({
    htmlContent,
    pdfFilename: `${title}.pdf`,
    title,
  });
};

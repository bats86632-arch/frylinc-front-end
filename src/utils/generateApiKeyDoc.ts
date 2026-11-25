import { ApiKeyRecord } from "../types";

export const generateApiKeyDoc = (apiKey: ApiKeyRecord, orgName: string, actualKey?: string) => {
  const baseUrl = import.meta.env.VITE_API_BASE_URL || "https://api.yourdomain.com";
  const finalActualKey = actualKey || apiKey.key;
  const displayedKey = finalActualKey || `YOUR_SECRET_API_KEY (Ending in ${apiKey.last4})`;

  const htmlContent = `
    <div style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1f2937; background-color: #ffffff; line-height: 1.6; font-size: 12px; padding: 40px; box-sizing: border-box;">
      <h1 style="font-size: 24px; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; margin-bottom: 20px; color: #dc2626; margin-top: 0; font-weight: bold;">Fyrlinc API Integration Manual</h1>
      
      <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
        <p style="margin: 0 0 10px 0;"><strong style="color: #4b5563;">Organization:</strong> ${orgName}</p>
        <p style="margin: 0 0 10px 0;"><strong style="color: #4b5563;">Key Label:</strong> ${apiKey.label}</p>
        <p style="margin: 0 0 10px 0;"><strong style="color: #4b5563;">API Key:</strong> ${displayedKey}</p>
      </div>

      ${finalActualKey ? `
      <div style="background: #fee2e2; border: 1px solid #f87171; border-radius: 8px; padding: 15px; margin-bottom: 30px; color: #991b1b;">
        <strong style="display: block; margin-bottom: 8px;">YOUR SECRET API KEY (DO NOT SHARE):</strong>
        <code style="background: transparent; color: #991b1b; font-size: 14px; font-family: 'Courier New', Courier, monospace; word-break: break-all;">${finalActualKey}</code>
      </div>
      ` : ""}

      <h2 style="font-size: 18px; margin-top: 30px; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px; color: #111827; font-weight: bold;">1. Authentication</h2>
      <p style="margin-bottom: 10px;">All API requests must be authenticated using the <code style="background: #f1f5f9; color: #0f172a; padding: 2px 6px; border-radius: 4px; font-family: 'Courier New', Courier, monospace; font-size: 13px;">x-api-key</code> HTTP header.</p>
      <pre style="background: #1e293b; color: #f8fafc; padding: 15px; border-radius: 8px; overflow-x: auto; font-family: 'Courier New', Courier, monospace; font-size: 12px; line-height: 1.4; margin-top: 10px; margin-bottom: 20px;"><code>Authorization-Header:
x-api-key: ${displayedKey}</code></pre>

      <div style="page-break-before: always;"></div>

      <h2 style="font-size: 18px; margin-top: 30px; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px; color: #111827; font-weight: bold;">2. Endpoints Overview</h2>

      <h3 style="font-size: 14px; margin-top: 25px; margin-bottom: 10px; color: #374151; font-weight: bold;">GET /panels</h3>
      <p style="margin-bottom: 10px;">Retrieves a list of all fire panels scoped to your API key.</p>
      <pre style="background: #1e293b; color: #f8fafc; padding: 15px; border-radius: 8px; overflow-x: auto; font-family: 'Courier New', Courier, monospace; font-size: 12px; line-height: 1.4; margin-top: 10px; margin-bottom: 15px;"><code>curl -X GET "${baseUrl}/panels" \\
  -H "x-api-key: ${displayedKey}" \\
  -H "Content-Type: application/json"</code></pre>
      
      <strong style="color: #4b5563; display: block; margin-bottom: 8px;">Response Format:</strong>
      <pre style="background: #1e293b; color: #f8fafc; padding: 15px; border-radius: 8px; overflow-x: auto; font-family: 'Courier New', Courier, monospace; font-size: 12px; line-height: 1.4; margin-top: 5px; margin-bottom: 20px;"><code>{
  "panels": [
    {
      "serial": "219111",
      "name": "Main Warehouse Panel",
      "panelType": "Fire Alarm",
      "companyId": "${apiKey.companyId || "comp_123"}",
      "branchId": "branch_north_facility",
      "online": true,
      "alarm": false,
      "zones": {
        // Per-zone values: "NORMAL" | "FIRE_ALARM" | "FAULT_SHORT" | "FAULT_OPEN" | "ISOLATE" | "OFFLINE"
        // (Security panels emit "ALARM" instead of "FIRE_ALARM")
        "zone1": "NORMAL",
        "zone2": "NORMAL",
        "zone3": "NORMAL",
        "zone4": "NORMAL",
        "zone5": "NORMAL",
        "zone6": "NORMAL",
        "zone7": "NORMAL",
        "zone8": "NORMAL",
        // Special zones at the end ("NORMAL" | "TRIGGERED" | "OFFLINE")
        "earthFault": "NORMAL",  // Earthing / ground fault (Security: "tamper")
        "evacuate": "NORMAL",    // Manual Evacuate / EVA (Security: "sirenCut", "evacuate")
        "lowBattery": "NORMAL"   // Low Battery alert (Security also includes "nightZone")
      },
      "rawString": "219111$1$1$1$1$1$1$1$1",
      "updatedAt": "2026-11-25T13:55:04.000Z"
    }
  ],
  "nextPageToken": "219111"
}</code></pre>

      <h3 style="font-size: 14px; margin-top: 25px; margin-bottom: 10px; color: #374151; font-weight: bold;">GET /panels/:serial</h3>
      <p style="margin-bottom: 10px;">Retrieves detailed information, including active alarms and zones, for a specific panel.</p>
      <pre style="background: #1e293b; color: #f8fafc; padding: 15px; border-radius: 8px; overflow-x: auto; font-family: 'Courier New', Courier, monospace; font-size: 12px; line-height: 1.4; margin-top: 10px; margin-bottom: 20px;"><code>curl -X GET "${baseUrl}/panels/219111" \\
  -H "x-api-key: ${displayedKey}" \\
  -H "Content-Type: application/json"</code></pre>

      <h3 style="font-size: 14px; margin-top: 25px; margin-bottom: 10px; color: #374151; font-weight: bold;">PATCH /panels/:serial</h3>
      <p style="margin-bottom: 10px;">Updates mutable configuration fields for a specific panel.</p>
      <pre style="background: #1e293b; color: #f8fafc; padding: 15px; border-radius: 8px; overflow-x: auto; font-family: 'Courier New', Courier, monospace; font-size: 12px; line-height: 1.4; margin-top: 10px; margin-bottom: 20px;"><code>curl -X PATCH "${baseUrl}/panels/219111" \\
  -H "x-api-key: ${displayedKey}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Updated Warehouse Panel",
    "ipAddress": "192.168.1.150"
  }'</code></pre>

      <div style="page-break-before: always;"></div>

      <h3 style="font-size: 14px; margin-top: 25px; margin-bottom: 10px; color: #374151; font-weight: bold;">GET /branches</h3>
      <p style="margin-bottom: 10px;">Retrieves a list of branches (facilities/locations) associated with the organization.</p>
      <pre style="background: #1e293b; color: #f8fafc; padding: 15px; border-radius: 8px; overflow-x: auto; font-family: 'Courier New', Courier, monospace; font-size: 12px; line-height: 1.4; margin-top: 10px; margin-bottom: 20px;"><code>curl -X GET "${baseUrl}/branches" \\
  -H "x-api-key: ${displayedKey}" \\
  -H "Content-Type: application/json"</code></pre>

      <h3 style="font-size: 14px; margin-top: 25px; margin-bottom: 10px; color: #374151; font-weight: bold;">GET /audit-logs</h3>
      <p style="margin-bottom: 10px;">Retrieves system audit logs. Useful for compliance monitoring.</p>
      <pre style="background: #1e293b; color: #f8fafc; padding: 15px; border-radius: 8px; overflow-x: auto; font-family: 'Courier New', Courier, monospace; font-size: 12px; line-height: 1.4; margin-top: 10px; margin-bottom: 20px;"><code>curl -X GET "${baseUrl}/audit-logs" \\
  -H "x-api-key: ${displayedKey}" \\
  -H "Content-Type: application/json"</code></pre>

      <h3 style="font-size: 14px; margin-top: 25px; margin-bottom: 10px; color: #374151; font-weight: bold;">POST /panels/:serial/commands</h3>
      <p style="margin-bottom: 10px;">Pushes a command to a specific panel. Supported command formats:</p>
      <ul style="margin-bottom: 15px; padding-left: 20px; font-size: 13px;">
        <li style="margin-bottom: 5px;"><strong>ARM</strong>: Evacuate or trigger global fire alarm (e.g., <code style="background: #f1f5f9; padding: 2px 4px; border-radius: 4px; font-family: monospace;">ARM</code>).</li>
        <li style="margin-bottom: 5px;"><strong>ZONE OFF</strong>: Silence or reset all active zones (e.g., <code style="background: #f1f5f9; padding: 2px 4px; border-radius: 4px; font-family: monospace;">ZONE OFF</code>).</li>
        <li style="margin-bottom: 5px;"><strong>MOB=&lt;slot&gt;=&lt;phone&gt;</strong>: Program contact number into slot 01-09 (e.g., <code style="background: #f1f5f9; padding: 2px 4px; border-radius: 4px; font-family: monospace;">MOB=01=+15550192831</code>).</li>
      </ul>
      <pre style="background: #1e293b; color: #f8fafc; padding: 15px; border-radius: 8px; overflow-x: auto; font-family: 'Courier New', Courier, monospace; font-size: 12px; line-height: 1.4; margin-top: 10px; margin-bottom: 20px;"><code>curl -X POST "${baseUrl}/panels/219111/commands" \\
  -H "x-api-key: ${displayedKey}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "command": "ZONE OFF",
    "txMode": "plain",
    "ackRequired": true,
    "ackPattern": "OK"
  }'</code></pre>

      <div style="page-break-before: always;"></div>

      <h2 style="font-size: 18px; margin-top: 30px; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px; color: #111827; font-weight: bold;">3. Output Format & Real-Time Specifications</h2>

      <h3 style="font-size: 14px; margin-top: 20px; margin-bottom: 8px; color: #374151; font-weight: bold;">A. Panel Status Response (GET /panels/:serial)</h3>
      <p style="margin-bottom: 8px;">Returns a concise, zone-wise status object along with the raw hardware frame:</p>
      <pre style="background: #1e293b; color: #f8fafc; padding: 15px; border-radius: 8px; overflow-x: auto; font-family: 'Courier New', Courier, monospace; font-size: 12px; line-height: 1.4; margin-top: 5px; margin-bottom: 15px;"><code>{
  "serial": "219111",
  "name": "Main Warehouse Panel",
  "panelType": "Fire Alarm",
  "companyId": "${apiKey.companyId || "comp_123"}",
  "branchId": "branch_north_facility",
  "online": true,
  "alarm": true,
  "zones": {
    // Standard zones (1–8) possible outputs per zone:
    // "NORMAL"      -> Healthy / standby (code 1)
    // "FIRE_ALARM"  -> Active fire trigger (code 2; Security panels emit "ALARM")
    // "FAULT_SHORT" -> Short circuit fault on zone wire (code 3)
    // "FAULT_OPEN"  -> Open loop / disconnected wire fault (code 4)
    // "ISOLATE"     -> Zone manually bypassed / disabled (code 5)
    // "OFFLINE"     -> Uninitialized or panel offline (code 0 / null)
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
    "evacuate": "NORMAL",    // Manual Evacuate (EVA) switch active
    "lowBattery": "NORMAL"   // Backup battery voltage low
    // Security panels instead emit: "tamper", "sirenCut", "evacuate", "lowBattery", "nightZone"
  },
  "rawString": "219111$1$2$3$4$5$1$1$0",
  "updatedAt": "2026-11-25T13:55:04.000Z"
}</code></pre>

      <h3 style="font-size: 14px; margin-top: 20px; margin-bottom: 8px; color: #374151; font-weight: bold;">B. Panel Events & Command Responses</h3>
      <p style="margin-bottom: 8px;">Chronological logs from <code style="font-family: monospace;">GET /panels/:serial/events</code> and queue acks from <code style="font-family: monospace;">POST /panels/:serial/commands</code>:</p>
      <pre style="background: #1e293b; color: #f8fafc; padding: 15px; border-radius: 8px; overflow-x: auto; font-family: 'Courier New', Courier, monospace; font-size: 12px; line-height: 1.4; margin-top: 5px; margin-bottom: 15px;"><code>// GET /panels/:serial/events
{
  "events": [
    { "id": "evt_001", "type": "alarm", "serial": "219111", "zone": "zone2", "timestamp": "2026-11-25T13:55:04.000Z" },
    { "id": "evt_002", "type": "clear", "serial": "219111", "zone": "zone2", "timestamp": "2026-11-25T13:56:10.000Z" },
    { "id": "evt_003", "type": "fault", "serial": "219111", "zone": "zone4", "faultType": "open", "timestamp": "2026-11-25T13:52:00.000Z" }
  ]
}

// POST /panels/:serial/commands response
{ "ok": true, "serial": "219111", "commandId": "cmd_9a8b7c6d5e", "status": "queued" }</code></pre>

      <h3 style="font-size: 14px; margin-top: 20px; margin-bottom: 8px; color: #374151; font-weight: bold;">C. Update Latency & Notifications</h3>
      <div style="background: #f0fdf4; border: 1px solid #86efac; border-radius: 8px; padding: 12px; margin-bottom: 15px;">
        <p style="margin: 0; color: #15803d; font-size: 12px; line-height: 1.5;">
          <strong>Alarms &amp; Faults (&lt; 1–2s):</strong> Fire alarms, clears, and faults bypass throttling and update immediately.<br/>
          <strong>Standby Heartbeat (30s):</strong> Steady normal telemetry updates on a 30-second interval.
        </p>
      </div>
      <pre style="background: #1e293b; color: #f8fafc; padding: 12px; border-radius: 8px; overflow-x: auto; font-family: 'Courier New', Courier, monospace; font-size: 12px; line-height: 1.4; margin-top: 5px; margin-bottom: 15px;"><code>POST ${baseUrl}/panels/219111/notifications/seen   # Acknowledge alert banner
POST ${baseUrl}/panels/219111/notifications/clear  # Clear active alert banner</code></pre>

      <div style="margin-top: 50px; font-size: 11px; color: #9ca3af; text-align: center;">
        Generated on ${new Date().toLocaleString()} for ${orgName}. Confidential.
      </div>
    </div>
  `;

  const printWindow = window.open("", "_blank");
  if (printWindow) {
    printWindow.document.write(`
      <html>
        <head>
          <title>Fyrlinc_API_Manual_${apiKey.label.replace(/\s+/g, '_')}_${apiKey.last4}</title>
          <style>
            @media print {
              body { margin: 0; padding: 20px; -webkit-print-color-adjust: exact; }
              @page { margin: 10mm; }
            }
          </style>
        </head>
        <body>
          ${htmlContent}
          <script>
            window.onload = () => {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  } else {
    console.error("Popup blocked. Could not open print window.");
  }
};

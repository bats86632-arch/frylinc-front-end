import { describe, it, expect, vi, beforeEach } from 'vitest';
import { buildApiKeyDocHtml, generateApiKeyDoc } from '../generateApiKeyDoc';
import { ApiKeyRecord } from '../../types';

describe('generateApiKeyDoc', () => {
  let mockWindow: any;

  beforeEach(() => {
    mockWindow = {
      document: {
        write: vi.fn(),
        close: vi.fn(),
      },
    };
    (globalThis as any).window = {
      open: vi.fn().mockReturnValue(mockWindow),
    };
  });

  const sampleKey: ApiKeyRecord = {
    id: 'key_abc_123',
    label: 'Warehouse Automation',
    role: 'system_integrator',
    last4: '9f8e',
    enabled: true,
    status: 'active',
    companyId: 'comp_warehouse',
    branchIds: ['branch_north'],
    webhookUrl: null,
    expiresAt: null,
    createdByUid: 'uid_admin',
    createdAt: null,
    lastUsedAt: null,
  };

  it('builds comprehensive manual containing all commands, zone outputs, special zones, and examples', () => {
    const html = buildApiKeyDocHtml(sampleKey, 'Acme Warehouse', 'raw_secret_key_xyz');

    expect(html).toContain('Fyrlinc REST API Integration Manual');
    expect(html).toContain('Acme Warehouse');
    expect(html).toContain('branch_north');
    expect(html).toContain('raw_secret_key_xyz');

    // Zone outputs & special zones
    expect(html).toContain('NORMAL');
    expect(html).toContain('FIRE_ALARM');
    expect(html).toContain('FAULT_SHORT');
    expect(html).toContain('FAULT_OPEN');
    expect(html).toContain('ISOLATE');
    expect(html).toContain('OFFLINE');
    expect(html).toContain('earthFault');
    expect(html).toContain('evacuate');
    expect(html).toContain('lowBattery');
    expect(html).toContain('nightZone');

    // Hardware commands
    expect(html).toContain('ARM');
    expect(html).toContain('ZONE OFF');
    expect(html).toContain('EVA / EVAC');
    expect(html).toContain('RESET 1 .. RESET 8');
    expect(html).toContain('ISO1 .. ISO8');
    expect(html).toContain('MOB=01=+919876543210');

    // Code samples
    expect(html).toContain('Node.js (fetch)');
    expect(html).toContain('Python (requests)');

    // Cover layout & TOC
    expect(html).toContain('doc-cover');
    expect(html).toContain('doc-contents-grid');
    expect(html).toContain('/panels/:serial/events');
  });

  it('escapes HTML characters in organization and key metadata', () => {
    const xssKey: ApiKeyRecord = { ...sampleKey, label: '<img src=x onerror=alert(1)>' };
    const html = buildApiKeyDocHtml(xssKey, 'Org <Test> & Co', 'key_<unsafe>');

    expect(html).not.toContain('<img src=x onerror=alert(1)>');
    expect(html).toContain('Org &lt;Test&gt; &amp; Co');
    expect(html).toContain('key_&lt;unsafe&gt;');
  });

  it('writes responsive manual HTML to print window on web', () => {
    generateApiKeyDoc(sampleKey, 'Acme Warehouse', 'raw_secret_key_xyz');

    expect(window.open).toHaveBeenCalledWith('', '_blank');
    expect(mockWindow.document.write).toHaveBeenCalledTimes(1);
    expect(mockWindow.document.close).toHaveBeenCalledTimes(1);

    const written = mockWindow.document.write.mock.calls[0][0];
    expect(written).toContain('name="viewport"');
    expect(written).toContain('Fyrlinc_API_Manual_Warehouse_Automation_9f8e');
    expect(written).toContain('doc-pdf-mode');
    expect(written).toContain('doc-page-break');
    expect(written).toContain('size: A4 portrait');
  });
});

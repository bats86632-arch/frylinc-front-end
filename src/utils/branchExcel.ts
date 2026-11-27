import { BulkBranchInput } from '../api/BranchService';

export interface ParsedBranchExcelResult {
  validBranches: BulkBranchInput[];
  errors: string[];
  failedCount: number;
}

function getRowValue(row: Record<string, unknown>, keys: string[]): string | undefined {
  const entries = Object.entries(row);
  for (const key of keys) {
    if (row[key] !== undefined && row[key] !== null) {
      const val = String(row[key]).trim();
      if (val) return val;
    }
  }

  const normalizedTargets = keys.map((k) => k.toLowerCase().replace(/[\s_-]+/g, ''));
  for (const [rawKey, rawVal] of entries) {
    if (rawVal === undefined || rawVal === null) continue;
    const normalizedKey = rawKey.toLowerCase().replace(/[\s_-]+/g, '');
    if (normalizedTargets.includes(normalizedKey)) {
      const val = String(rawVal).trim();
      if (val) return val;
    }
  }
  return undefined;
}

/**
 * Normalizes worksheet rows into branch payloads scoped to a single selected organization.
 */
export function parseBranchExcelRows(
  rows: Record<string, unknown>[],
  targetCompanyId: string,
): ParsedBranchExcelResult {
  const validBranches: BulkBranchInput[] = [];
  const errors: string[] = [];

  for (const [index, row] of rows.entries()) {
    const rowNum = index + 2;
    const branchName = getRowValue(row, ['Branch Name', 'branchName', 'name']);

    if (!branchName) {
      errors.push(`Row ${rowNum} (Unknown): Branch Name is required.`);
      continue;
    }

    const rowCompanyId = getRowValue(row, ['Company ID', 'Organization ID', 'companyId']);
    if (rowCompanyId && rowCompanyId !== targetCompanyId) {
      errors.push(
        `Row ${rowNum} (${branchName}): Targets organization "${rowCompanyId}". Switch to that organization to upload its branches.`,
      );
      continue;
    }

    validBranches.push({
      name: branchName,
      companyId: targetCompanyId,
      bsrCode: getRowValue(row, ['BSR Code', 'bsrCode', 'bsr_code']),
      addressLine1: getRowValue(row, ['Address Line 1', 'addressLine1', 'Address 1', 'Address', 'address']),
      addressLine2: getRowValue(row, ['Address Line 2', 'addressLine2', 'Address 2']),
      city: getRowValue(row, ['City', 'city']),
      state: getRowValue(row, ['State', 'state']),
      zipCode: getRowValue(row, ['Zip Code', 'zipCode', 'Zip', 'zip', 'Postal Code']),
      supervisorName: getRowValue(row, ['Supervisor Name', 'supervisorName', 'Supervisor']),
      contactNumber: getRowValue(row, ['Contact Number', 'contactNumber', 'Phone', 'phone', 'Phone Number']),
      emailAddress: getRowValue(row, ['Email Address', 'emailAddress', 'Email', 'email']),
    });
  }

  return {
    validBranches,
    errors,
    failedCount: errors.length,
  };
}

import { describe, it, expect } from 'vitest';
import { parseBranchExcelRows } from '../branchExcel';

describe('parseBranchExcelRows', () => {
  it('maps template headers and coerces numeric fields cleanly', () => {
    const result = parseBranchExcelRows(
      [
        {
          'Branch Name': ' Mumbai South Branch ',
          'BSR Code': 'MUM-01',
          'Address Line 1': 'Nariman Point',
          City: 'Mumbai',
          State: 'Maharashtra',
          'Zip Code': 400021,
          'Supervisor Name': 'John Doe',
          'Contact Number': 9876543210,
          'Email Address': 'mumbai.south@example.com',
        },
      ],
      'comp-a',
    );

    expect(result.failedCount).toBe(0);
    expect(result.errors).toEqual([]);
    expect(result.validBranches).toEqual([
      {
        name: 'Mumbai South Branch',
        companyId: 'comp-a',
        bsrCode: 'MUM-01',
        addressLine1: 'Nariman Point',
        addressLine2: undefined,
        city: 'Mumbai',
        state: 'Maharashtra',
        zipCode: '400021',
        supervisorName: 'John Doe',
        contactNumber: '9876543210',
        emailAddress: 'mumbai.south@example.com',
      },
    ]);
  });

  it('supports flexible header aliases and rejects rows missing branch name or targeting another org', () => {
    const result = parseBranchExcelRows(
      [
        { branchName: 'East Wing', bsr_code: 'EW-1', phone: '1112223334' },
        { 'Branch Name': '   ', City: 'Pune' },
        { 'Branch Name': 'Foreign Org Branch', 'Company ID': 'comp-b' },
        { 'Branch Name': 'Same Org Branch', companyId: 'comp-a' },
      ],
      'comp-a',
    );

    expect(result.validBranches).toHaveLength(2);
    expect(result.validBranches[0].name).toBe('East Wing');
    expect(result.validBranches[0].bsrCode).toBe('EW-1');
    expect(result.validBranches[0].contactNumber).toBe('1112223334');
    expect(result.validBranches[1].name).toBe('Same Org Branch');

    expect(result.failedCount).toBe(2);
    expect(result.errors).toEqual([
      'Row 3 (Unknown): Branch Name is required.',
      'Row 4 (Foreign Org Branch): Targets organization "comp-b". Switch to that organization to upload its branches.',
    ]);
  });
});

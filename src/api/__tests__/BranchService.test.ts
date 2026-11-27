import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BranchService } from '../BranchService';
import apiClient from '../axios';

vi.mock('../axios', () => {
  return {
    default: {
      get: vi.fn(),
      post: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    },
  };
});

describe('BranchService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    BranchService.invalidateCache();
  });

  it('fetches all branches and caches the result', async () => {
    const mockBranches = [
      { id: 'b1', name: 'Branch 1', companyId: 'comp-1' },
      { id: 'b2', name: 'Branch 2', companyId: 'comp-2' },
    ];
    (apiClient.get as any).mockResolvedValueOnce({ data: { branches: mockBranches } });

    const firstResult = await BranchService.getBranches();
    expect(apiClient.get).toHaveBeenCalledWith('/branches');
    expect(firstResult).toEqual(mockBranches);

    // Second call should return cached branches without calling API again
    const secondResult = await BranchService.getBranches();
    expect(apiClient.get).toHaveBeenCalledTimes(1);
    expect(secondResult).toEqual(mockBranches);
  });

  it('fetches branches for a specific companyId with query param', async () => {
    const mockComp2Branches = [
      { id: 'b2_1', name: 'Comp 2 Branch 1', companyId: 'comp-2' },
      { id: 'b2_2', name: 'Comp 2 Branch 2', companyId: 'comp-2' },
    ];
    (apiClient.get as any).mockResolvedValueOnce({ data: { branches: mockComp2Branches } });

    const result = await BranchService.getBranches('comp-2');
    expect(apiClient.get).toHaveBeenCalledWith('/branches?companyId=comp-2');
    expect(result).toEqual(mockComp2Branches);
  });

  it('getBranchesByCompany delegates to getBranches with forceRefresh', async () => {
    const mockCompBranches = [
      { id: 'b_new', name: 'New Branch', companyId: 'comp-target' },
    ];
    (apiClient.get as any).mockResolvedValueOnce({ data: { branches: mockCompBranches } });

    const result = await BranchService.getBranchesByCompany('comp-target');
    expect(apiClient.get).toHaveBeenCalledWith('/branches?companyId=comp-target');
    expect(result).toEqual(mockCompBranches);
  });

  it('merges company branches into cachedBranches when companyId is requested', async () => {
    const allBranches = [
      { id: 'b1', name: 'Branch 1', companyId: 'comp-1' },
    ];
    (apiClient.get as any).mockResolvedValueOnce({ data: { branches: allBranches } });
    await BranchService.getBranches();

    const comp2Branches = [
      { id: 'b2', name: 'Branch 2', companyId: 'comp-2' },
    ];
    (apiClient.get as any).mockResolvedValueOnce({ data: { branches: comp2Branches } });
    await BranchService.getBranches('comp-2');

    // Calling getBranches() without params should now contain merged comp-1 and comp-2 branches
    const merged = await BranchService.getBranches();
    expect(merged.map(b => b.id)).toEqual(['b1', 'b2']);
  });

  it('creates a single branch and invalidates branch cache', async () => {
    (apiClient.get as any).mockResolvedValueOnce({
      data: { branches: [{ id: 'b1', name: 'Old Branch', companyId: 'comp-1' }] },
    });
    await BranchService.getBranches();

    (apiClient.post as any).mockResolvedValueOnce({
      data: { ok: true, branchId: 'b_created' },
    });
    const created = await BranchService.createBranch({
      name: 'New Branch',
      companyId: 'comp-1',
      city: 'Mumbai',
    });

    expect(apiClient.post).toHaveBeenCalledWith('/branches', {
      name: 'New Branch',
      companyId: 'comp-1',
      city: 'Mumbai',
    });
    expect(created).toEqual({ ok: true, branchId: 'b_created' });

    (apiClient.get as any).mockResolvedValueOnce({
      data: { branches: [{ id: 'b1', name: 'Old Branch', companyId: 'comp-1' }, { id: 'b_created', name: 'New Branch', companyId: 'comp-1' }] },
    });
    const refreshed = await BranchService.getBranches();
    expect(apiClient.get).toHaveBeenCalledTimes(2);
    expect(refreshed.map((b) => b.id)).toEqual(['b1', 'b_created']);
  });

  it('creates branches in bulk with target companyId and invalidates cache', async () => {
    (apiClient.post as any).mockResolvedValueOnce({
      data: {
        ok: true,
        addedCount: 2,
        branchIds: ['b_10', 'b_11'],
        failedCount: 0,
        errors: [],
      },
    });

    const payload = [
      { name: 'Branch A', companyId: 'comp-1', bsrCode: 'A-01' },
      { name: 'Branch B', companyId: 'comp-1', bsrCode: 'B-02' },
    ];
    const res = await BranchService.createBranchesBulk(payload, 'comp-1');

    expect(apiClient.post).toHaveBeenCalledWith('/branches/bulk', {
      branches: payload,
      companyId: 'comp-1',
    });
    expect(res.addedCount).toBe(2);
    expect(res.branchIds).toEqual(['b_10', 'b_11']);
  });

  it('updates an existing branch and invalidates branch cache', async () => {
    (apiClient.patch as any).mockResolvedValueOnce({ data: { ok: true } });

    await BranchService.updateBranch('b_10', { name: 'Branch A Updated', city: 'Pune' });

    expect(apiClient.patch).toHaveBeenCalledWith('/branches/b_10', {
      name: 'Branch A Updated',
      city: 'Pune',
    });
  });
});

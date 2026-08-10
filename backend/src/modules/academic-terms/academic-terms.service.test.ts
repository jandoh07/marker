import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AcademicTermsService } from './academic-terms.service.ts';
import type { AcademicTermsRepository } from './academic-terms.repository.ts';

describe('AcademicTermsService', () => {
  let mockRepo: Partial<AcademicTermsRepository>;
  let academicTermsService: AcademicTermsService;
  const institutionId = 'inst-123';

  beforeEach(() => {
    mockRepo = {
      findAllByInstitution: vi.fn().mockResolvedValue({
        terms: [
          {
            id: 'term-1',
            name: 'Fall 2026',
            startDate: new Date('2026-09-01'),
            endDate: new Date('2026-12-20'),
            institutionId,
          },
        ],
        total: 1,
        page: 1,
        limit: 20,
      }),
      findCurrentTerm: vi.fn().mockResolvedValue({
        id: 'term-1',
        name: 'Fall 2026',
        startDate: new Date('2026-09-01'),
        endDate: new Date('2026-12-20'),
        institutionId,
      }),
      findById: vi.fn().mockImplementation((id: string) =>
        id === 'term-1'
          ? Promise.resolve({
              id: 'term-1',
              name: 'Fall 2026',
              startDate: new Date('2026-09-01'),
              endDate: new Date('2026-12-20'),
              institutionId,
            })
          : Promise.resolve(null),
      ),
      create: vi.fn().mockImplementation((data) =>
        Promise.resolve({
          id: 'term-new',
          ...data,
        }),
      ),
      update: vi.fn().mockImplementation((id, _instId, data) =>
        Promise.resolve({
          id,
          name: data.name || 'Fall 2026',
          startDate: data.startDate || new Date('2026-09-01'),
          endDate: data.endDate || new Date('2026-12-20'),
          institutionId,
        }),
      ),
      delete: vi.fn().mockResolvedValue({ id: 'term-1' }),
    };

    academicTermsService = new AcademicTermsService(
      mockRepo as AcademicTermsRepository,
    );
  });

  it('should list academic terms for an institution', async () => {
    const result = await academicTermsService.list(institutionId, {
      page: 1,
      limit: 20,
    });
    expect(result.terms).toHaveLength(1);
    expect(result.terms[0].name).toBe('Fall 2026');
  });

  it('should return the current active term', async () => {
    const current = await academicTermsService.getCurrentTerm(institutionId);
    expect(current.id).toBe('term-1');
  });

  it('should create an academic term with valid dates', async () => {
    const data = {
      name: 'Spring 2027',
      startDate: '2027-01-15T00:00:00.000Z',
      endDate: '2027-05-15T00:00:00.000Z',
    };

    const term = await academicTermsService.create(data, institutionId);
    expect(term.name).toBe('Spring 2027');
    expect(mockRepo.create).toHaveBeenCalled();
  });

  it('should throw an error if startDate is after endDate', async () => {
    const data = {
      name: 'Invalid Term',
      startDate: '2027-05-15T00:00:00.000Z',
      endDate: '2027-01-15T00:00:00.000Z',
    };

    await expect(
      academicTermsService.create(data, institutionId),
    ).rejects.toThrow('startDate must be before endDate.');
  });

  it('should update an academic term', async () => {
    const updated = await academicTermsService.update(
      'term-1',
      institutionId,
      { name: 'Fall 2026 Updated' },
    );
    expect(updated.name).toBe('Fall 2026 Updated');
  });

  it('should delete an academic term', async () => {
    await academicTermsService.delete('term-1', institutionId);
    expect(mockRepo.delete).toHaveBeenCalledWith('term-1');
  });
});

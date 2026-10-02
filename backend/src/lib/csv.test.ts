import { describe, it, expect } from 'vitest';
import { convertToCsv } from './csv.ts';

describe('convertToCsv', () => {
  it('should return an empty string for empty data', () => {
    expect(convertToCsv([])).toBe('');
  });

  it('should convert an array of objects to valid CSV', () => {
    const data = [
      { id: '1', name: 'Alice', age: 20 },
      { id: '2', name: 'Bob', age: 22 },
    ];
    const result = convertToCsv(data);
    const lines = result.split('\n');

    expect(lines[0]).toBe('"id","name","age"');
    expect(lines[1]).toBe('"1","Alice","20"');
    expect(lines[2]).toBe('"2","Bob","22"');
  });

  it('should handle null, undefined, dates, and escape double quotes', () => {
    const date = new Date('2026-08-01T12:00:00.000Z');
    const data = [
      {
        text: 'He said "Hello"',
        notes: null,
        created: date,
      },
    ];
    const result = convertToCsv(data);
    const lines = result.split('\n');

    expect(lines[0]).toBe('"text","notes","created"');
    expect(lines[1]).toBe('"He said ""Hello""","","2026-08-01T12:00:00.000Z"');
  });

  it('should collect unique headers across objects with different keys', () => {
    const data = [
      { a: 1, b: 2 },
      { b: 3, c: 4 },
    ];
    const result = convertToCsv(data);
    const lines = result.split('\n');

    expect(lines[0]).toBe('"a","b","c"');
    expect(lines[1]).toBe('"1","2",""');
    expect(lines[2]).toBe('"","3","4"');
  });
});

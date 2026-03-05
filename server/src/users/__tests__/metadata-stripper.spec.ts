import { stripMetadata } from '../utils/metadata-stripper.util';

describe('stripMetadata', () => {
  it('should remove default metadata fields from a flat object', () => {
    const input = {
      id: 'uuid-1',
      userId: 'user-1',
      fullName: 'John Doe',
      createdAt: new Date(),
      updatedAt: new Date(),
      password: 'secretPassword',
      phone: '123456789'
    };

    const result = stripMetadata(input);

    expect(result).toEqual({
      fullName: 'John Doe',
      phone: '123456789'
    });
    expect(result.id).toBeUndefined();
    expect(result.userId).toBeUndefined();
    expect(result.createdAt).toBeUndefined();
    expect(result.updatedAt).toBeUndefined();
    expect(result.password).toBeUndefined();
  });

  it('should recursively remove metadata from nested objects and arrays', () => {
    const input = {
      id: 'parent-id',
      name: 'Parent',
      nested: {
        id: 'child-id',
        value: 'some value',
        userId: 'some-user'
      },
      list: [
        { id: 'item-1', data: 'data1', createdAt: new Date() },
        { id: 'item-2', data: 'data2' }
      ]
    };

    const result = stripMetadata(input);

    expect(result).toEqual({
      name: 'Parent',
      nested: {
        value: 'some value'
      },
      list: [
        { data: 'data1' },
        { data: 'data2' }
      ]
    });
  });

  it('should handle primitives and null values', () => {
    expect(stripMetadata(null)).toBeNull();
    expect(stripMetadata(undefined)).toBeUndefined();
    expect(stripMetadata(123)).toBe(123);
    expect(stripMetadata('string')).toBe('string');
  });

  it('should preserve Dates if they are not specifically excluded', () => {
    const now = new Date();
    const input = {
      otherDate: now,
      createdAt: now
    };

    const result = stripMetadata(input);

    expect(result.otherDate).toBeInstanceOf(Date);
    expect(result.otherDate.getTime()).toBe(now.getTime());
    expect(result.createdAt).toBeUndefined();
  });

  it('should support custom fields to strip', () => {
    const input = {
      id: '1',
      keepMe: 'keep',
      removeMe: 'remove'
    };

    const result = stripMetadata(input, ['removeMe']);

    expect(result).toEqual({
      id: '1',
      keepMe: 'keep'
    });
  });
});

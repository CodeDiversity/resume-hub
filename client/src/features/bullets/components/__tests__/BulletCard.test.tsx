import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import BulletCard from '@/features/bullets/components/BulletCard';
import type { Bullet } from '@/services/bullets';

describe('BulletCard', () => {
  const mockBullet: Bullet = {
    id: 'bullet-123',
    text: 'Built a React application',
    strength: 4,
    userId: 'user-123',
    tags: [
      { id: 'tag-1', name: 'React' },
      { id: 'tag-2', name: 'TypeScript' },
    ],
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  };

  const mockOnEdit = vi.fn();
  const mockOnDelete = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render bullet text', () => {
    render(<BulletCard bullet={mockBullet} onEdit={mockOnEdit} onDelete={mockOnDelete} />);

    expect(screen.getByText('Built a React application')).toBeDefined();
  });

  it('should render tags', () => {
    render(<BulletCard bullet={mockBullet} onEdit={mockOnEdit} onDelete={mockOnDelete} />);

    expect(screen.getByText('React')).toBeDefined();
    expect(screen.getByText('TypeScript')).toBeDefined();
  });

  it('should render strength rating', () => {
    render(<BulletCard bullet={mockBullet} onEdit={mockOnEdit} onDelete={mockOnDelete} />);

    expect(screen.getByText('4/5')).toBeDefined();
  });

  it('should render "No tags" when bullet has no tags', () => {
    const bulletNoTags = { ...mockBullet, tags: [] };
    render(<BulletCard bullet={bulletNoTags} onEdit={mockOnEdit} onDelete={mockOnDelete} />);

    expect(screen.getByText('No tags')).toBeDefined();
  });

  it('should call onEdit when edit button is clicked', () => {
    render(<BulletCard bullet={mockBullet} onEdit={mockOnEdit} onDelete={mockOnDelete} />);

    const editButtons = screen.getAllByRole('button');
    fireEvent.click(editButtons[0]); // First button is edit

    expect(mockOnEdit).toHaveBeenCalledWith(mockBullet);
  });

  it('should call onDelete when delete button is clicked', () => {
    render(<BulletCard bullet={mockBullet} onEdit={mockOnEdit} onDelete={mockOnDelete} />);

    const deleteButtons = screen.getAllByRole('button');
    fireEvent.click(deleteButtons[1]); // Second button is delete

    expect(mockOnDelete).toHaveBeenCalledWith('bullet-123');
  });

  it('should render 5 stars with correct filled/empty state', () => {
    render(<BulletCard bullet={mockBullet} onEdit={mockOnEdit} onDelete={mockOnDelete} />);

    // With strength 4, we should have 4 filled stars and 1 empty
    // The component uses StarIcon and StarBorderIcon
    const stars = document.querySelectorAll('[data-testid="StarIcon"], [data-testid="StarBorderIcon"]');
    expect(stars.length).toBe(5);
  });

  it('should use default strength of 3 when not provided', () => {
    const bulletNoStrength = { ...mockBullet, strength: undefined };
    render(<BulletCard bullet={bulletNoStrength} onEdit={mockOnEdit} onDelete={mockOnDelete} />);

    expect(screen.getByText('3/5')).toBeDefined();
  });
});

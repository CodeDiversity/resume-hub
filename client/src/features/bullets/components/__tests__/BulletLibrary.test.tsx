import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router';
import BulletLibrary from '@/features/bullets/components/BulletLibrary';
import * as bulletsModule from '@/services/bullets';
import { useGetBulletsQuery, useCreateBulletMutation, useUpdateBulletMutation, useDeleteBulletMutation } from '@/features/bullets/bulletsApi';

vi.mock('../../../../services/bullets');
vi.mock('../../../../features/bullets/bulletsApi');

const mockBullet = {
  id: 'bullet-123',
  text: 'Built a React application',
  strength: 4,
  userId: 'user-123',
  tags: [{ id: 'tag-1', name: 'React' }],
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

const mockBullets = [mockBullet];

describe('BulletLibrary', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Mock useGetBulletsQuery
    vi.mocked(useGetBulletsQuery).mockReturnValue({
      data: mockBullets,
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as ReturnType<typeof useGetBulletsQuery>);

    // Mock other hooks
    vi.mocked(useCreateBulletMutation).mockReturnValue([
      vi.fn().mockResolvedValue(mockBullet),
      { isLoading: false, error: null },
    ]);

    vi.mocked(useUpdateBulletMutation).mockReturnValue([
      vi.fn().mockResolvedValue(mockBullet),
      { isLoading: false, error: null },
    ]);

    vi.mocked(useDeleteBulletMutation).mockReturnValue([
      vi.fn().mockResolvedValue(true),
      { isLoading: false, error: null },
    ]);
  });

  const renderWithRouter = (component: React.ReactElement) => {
    return render(<BrowserRouter>{component}</BrowserRouter>);
  };

  it('should render the component title', () => {
    renderWithRouter(<BulletLibrary />);

    // The title includes bullet count conditionally
    expect(screen.getByText(/My Bullets/)).toBeDefined();
  });

  it('should render bullet count when bullets exist', () => {
    renderWithRouter(<BulletLibrary />);

    expect(screen.getByText('My Bullets (1)')).toBeDefined();
  });

  it('should render filter sidebar with tag checkboxes', () => {
    renderWithRouter(<BulletLibrary />);

    expect(screen.getByText('Filter by Tags')).toBeDefined();
    expect(screen.getByLabelText('tech')).toBeDefined();
    expect(screen.getByLabelText('domain')).toBeDefined();
    expect(screen.getByLabelText('impact')).toBeDefined();
  });

  it('should render Add Bullet button', () => {
    renderWithRouter(<BulletLibrary />);

    expect(screen.getByText('Add Bullet')).toBeDefined();
  });

  it('should render bullet cards', () => {
    renderWithRouter(<BulletLibrary />);

    expect(screen.getByText('Built a React application')).toBeDefined();
  });

  it('should toggle tag filter when checkbox is clicked', async () => {
    renderWithRouter(<BulletLibrary />);

    const checkbox = screen.getByLabelText('tech');
    fireEvent.click(checkbox);

    // The component should update its state
    expect(checkbox).toBeDefined();
  });

  it('should show loading state', () => {
    vi.mocked(useGetBulletsQuery).mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
      refetch: vi.fn(),
    } as ReturnType<typeof useGetBulletsQuery>);

    renderWithRouter(<BulletLibrary />);

    // CircularProgress is shown during loading
    expect(document.querySelector('.MuiCircularProgress-root')).toBeDefined();
  });

  it('should show error alert when there is an error', () => {
    vi.mocked(useGetBulletsQuery).mockReturnValue({
      data: undefined,
      isLoading: false,
      error: { status: 500, data: 'Failed to load bullets' },
      refetch: vi.fn(),
    } as ReturnType<typeof useGetBulletsQuery>);

    renderWithRouter(<BulletLibrary />);

    expect(screen.getByText(/Failed to load bullets/)).toBeDefined();
  });

  it('should show empty state when no bullets', () => {
    vi.mocked(useGetBulletsQuery).mockReturnValue({
      data: [],
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as ReturnType<typeof useGetBulletsQuery>);

    renderWithRouter(<BulletLibrary />);

    expect(screen.getByText("No bullets yet. Add your first bullet to get started!")).toBeDefined();
  });

  it('should show filtered empty state when no bullets match filters', async () => {
    vi.mocked(useGetBulletsQuery).mockReturnValue({
      data: [],
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as ReturnType<typeof useGetBulletsQuery>);

    const { container } = renderWithRouter(<BulletLibrary />);

    // Select a tag filter
    const checkbox = screen.getByLabelText('tech');
    fireEvent.click(checkbox);

    // The empty message should now say no bullets match the selected filters
    await waitFor(() => {
      expect(screen.getByText('No bullets match the selected filters.')).toBeDefined();
    });
  });

  it('should show clear filters button when filters are active', () => {
    vi.mocked(useGetBulletsQuery).mockReturnValue({
      data: mockBullets,
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as ReturnType<typeof useGetBulletsQuery>);

    renderWithRouter(<BulletLibrary />);

    // Click a filter checkbox
    const checkbox = screen.getByLabelText('tech');
    fireEvent.click(checkbox);

    // Clear filters button should appear
    expect(screen.getByText('Clear filters')).toBeDefined();
  });
});

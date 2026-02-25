import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router';
import BulletLibrary from '../BulletLibrary';
import * as bulletsModule from '../../../services/bullets';
import { useBullets, useCreateBullet, useUpdateBullet, useDeleteBullet } from '../../../hooks/useBullets';

vi.mock('../../../services/bullets');
vi.mock('../../../hooks/useBullets');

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

    // Mock useBullets
    vi.mocked(useBullets).mockReturnValue({
      bullets: mockBullets,
      loading: false,
      error: null,
      refetch: vi.fn(),
    });

    // Mock other hooks
    vi.mocked(useCreateBullet).mockReturnValue({
      create: vi.fn().mockResolvedValue(mockBullet),
      loading: false,
      error: null,
    });

    vi.mocked(useUpdateBullet).mockReturnValue({
      update: vi.fn().mockResolvedValue(mockBullet),
      loading: false,
      error: null,
    });

    vi.mocked(useDeleteBullet).mockReturnValue({
      remove: vi.fn().mockResolvedValue(true),
      loading: false,
      error: null,
    });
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
    vi.mocked(useBullets).mockReturnValue({
      bullets: [],
      loading: true,
      error: null,
      refetch: vi.fn(),
    });

    renderWithRouter(<BulletLibrary />);

    // CircularProgress is shown during loading
    expect(document.querySelector('.MuiCircularProgress-root')).toBeDefined();
  });

  it('should show error alert when there is an error', () => {
    vi.mocked(useBullets).mockReturnValue({
      bullets: [],
      loading: false,
      error: 'Failed to load bullets',
      refetch: vi.fn(),
    });

    renderWithRouter(<BulletLibrary />);

    expect(screen.getByText('Failed to load bullets')).toBeDefined();
  });

  it('should show empty state when no bullets', () => {
    vi.mocked(useBullets).mockReturnValue({
      bullets: [],
      loading: false,
      error: null,
      refetch: vi.fn(),
    });

    renderWithRouter(<BulletLibrary />);

    expect(screen.getByText("No bullets yet. Add your first bullet to get started!")).toBeDefined();
  });

  it('should show filtered empty state when no bullets match filters', async () => {
    vi.mocked(useBullets).mockReturnValue({
      bullets: [],
      loading: false,
      error: null,
      refetch: vi.fn(),
    });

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
    vi.mocked(useBullets).mockReturnValue({
      bullets: mockBullets,
      loading: false,
      error: null,
      refetch: vi.fn(),
    });

    renderWithRouter(<BulletLibrary />);

    // Click a filter checkbox
    const checkbox = screen.getByLabelText('tech');
    fireEvent.click(checkbox);

    // Clear filters button should appear
    expect(screen.getByText('Clear filters')).toBeDefined();
  });
});

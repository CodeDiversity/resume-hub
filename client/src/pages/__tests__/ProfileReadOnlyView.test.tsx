import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import ProfileReadOnlyView from '@/pages/ProfileReadOnlyView';
import type { Profile } from '@/services/profile';

const mockProfile: Profile = {
  id: 'user-123',
  email: 'john.doe@example.com',
  fullName: 'John Doe',
  phone: '+1 555-0123',
  city: 'San Francisco',
  state: 'CA',
  linkedInUrl: 'https://linkedin.com/in/johndoe',
  portfolioUrl: 'https://johndoe.com',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('ProfileReadOnlyView', () => {
  it('renders all profile fields correctly', () => {
    render(<ProfileReadOnlyView profile={mockProfile} />);

    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('john.doe@example.com')).toBeInTheDocument();
    expect(screen.getByText('+1 555-0123')).toBeInTheDocument();
    expect(screen.getByText('San Francisco, CA')).toBeInTheDocument();
    expect(screen.getByText('https://linkedin.com/in/johndoe')).toBeInTheDocument();
    expect(screen.getByText('https://johndoe.com')).toBeInTheDocument();
  });

  it('renders explicit incomplete cues for primary missing fields', () => {
    const incompleteProfile: Profile = {
      ...mockProfile,
      fullName: null,
      phone: null,
    };

    render(<ProfileReadOnlyView profile={incompleteProfile} />);

    // Primary fields show "Add your [name/phone]"
    expect(screen.getByText(/Add your name/i)).toBeInTheDocument();
    expect(screen.getByText(/Add your phone/i)).toBeInTheDocument();
    // Email is still there in this test
    expect(screen.getByText('john.doe@example.com')).toBeInTheDocument();
  });

  it('renders "— Not provided" for missing secondary fields', () => {
    const incompleteProfile: Profile = {
      ...mockProfile,
      city: null,
      state: null,
      linkedInUrl: null,
      portfolioUrl: null,
    };

    render(<ProfileReadOnlyView profile={incompleteProfile} />);

    // Secondary fields show "— Not provided"
    const notProvidedElements = screen.getAllByText(/Not provided/i);
    // Location (Current Address), LinkedIn Profile, Portfolio / Website
    expect(notProvidedElements.length).toBe(3);
    expect(notProvidedElements[0]).toHaveTextContent('— Not provided');
  });
});

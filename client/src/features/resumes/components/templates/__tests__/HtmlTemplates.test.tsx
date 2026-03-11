import React from 'react';
import { render, screen } from '@testing-library/react';
import ClassicHtml from '../ClassicHtml';
import ModernHtml from '../ModernHtml';
import MinimalHtml from '../MinimalHtml';

describe('HTML Templates', () => {
  const mockProps = {
    name: 'John Doe',
    email: 'john@example.com',
    phone: '555-1234',
    address: 'New York, NY',
    visibleSections: [
      { title: 'Work History', bulletIds: [], visible: true },
      { title: 'Skills', bulletIds: [], visible: true },
      { title: 'Education', bulletIds: [], visible: true },
    ],
    sectionBullets: new Map<string, never[]>([
      ['Skills', []],
    ]),
    workHistory: [
      {
        id: '1',
        company: 'Acme Corp',
        title: 'Software Engineer',
        startDate: '2020-01-01',
        endDate: '2023-12-31',
        bullets: [{ id: 'b1', text: 'Built features', strength: 3 }],
      },
    ],
    skills: [
      { id: '1', name: 'React', category: 'Frontend' },
      { id: '2', name: 'TypeScript', category: 'Languages' },
    ],
    projects: [],
    education: [
      {
        id: '1',
        institution: 'MIT',
        degree: 'Bachelor',
        fieldOfStudy: 'Computer Science',
        startDate: '2016-09-01',
        endDate: '2020-05-15',
        userId: 'user-1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ],
    training: [],
    themeColor: '#2563eb',
    fontFamily: 'Inter',
  };

  describe('ClassicHtml', () => {
    it('renders name correctly', () => {
      render(<ClassicHtml {...mockProps as any} />);
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    it('renders email correctly', () => {
      render(<ClassicHtml {...mockProps as any} />);
      expect(screen.getByText('john@example.com')).toBeInTheDocument();
    });

    it('renders work history section', () => {
      render(<ClassicHtml {...mockProps as any} />);
      expect(screen.getByText('Work History')).toBeInTheDocument();
    });

    it('renders company and title', () => {
      render(<ClassicHtml {...mockProps as any} />);
      expect(screen.getByText('Acme Corp — Software Engineer')).toBeInTheDocument();
    });

    it('applies custom theme color', () => {
      render(<ClassicHtml {...mockProps as any} themeColor="#ff0000" />);
      const header = document.querySelector('header');
      expect(header).toHaveStyle({ borderBottom: '2px solid #ff0000' });
    });
  });

  describe('ModernHtml', () => {
    it('renders name correctly', () => {
      render(<ModernHtml {...mockProps as any} />);
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    it('renders work history section', () => {
      render(<ModernHtml {...mockProps as any} />);
      expect(screen.getByText('Work History')).toBeInTheDocument();
    });

    it('renders skills with category styling', () => {
      render(<ModernHtml {...mockProps as any} />);
      expect(screen.getByText('React')).toBeInTheDocument();
    });

    it('applies theme color to header', () => {
      render(<ModernHtml {...mockProps as any} themeColor="#10b981" />);
      const header = document.querySelector('header');
      expect(header).toHaveStyle({ backgroundColor: '#10b981' });
    });
  });

  describe('MinimalHtml', () => {
    it('renders name correctly', () => {
      render(<MinimalHtml {...mockProps as any} />);
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    it('renders work history section', () => {
      render(<MinimalHtml {...mockProps as any} />);
      expect(screen.getByText('Work History')).toBeInTheDocument();
    });

    it('renders education section', () => {
      render(<MinimalHtml {...mockProps as any} />);
      expect(screen.getByText('Education')).toBeInTheDocument();
    });

    it('applies custom font family', () => {
      render(<MinimalHtml {...mockProps as any} fontFamily="Georgia" />);
      // The container div should have the font family applied
      const container = document.querySelector('div[class="p-8"]');
      expect(container?.getAttribute('style')).toContain('Georgia');
    });
  });
});

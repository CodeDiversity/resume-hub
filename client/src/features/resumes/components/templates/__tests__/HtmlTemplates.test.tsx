import React from 'react';
import { render, screen } from '@testing-library/react';
import { ClassicHtml } from '@/features/resumes/components/templates/ClassicTemplate/ClassicHtml';
import { ModernHtml } from '@/features/resumes/components/templates/ModernTemplate/ModernHtml';
import { MinimalHtml } from '@/features/resumes/components/templates/MinimalTemplate/MinimalHtml';
import type { TemplateProps } from '@/features/resumes/utils/templateRegistry';

describe('HTML Templates', () => {
  const mockProps: TemplateProps = {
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
        bullets: [
          {
            id: 'b1',
            text: 'Built features',
            strength: 3,
            userId: 'user-1',
            tags: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
        userId: 'user-1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ],
    skills: [
      {
        id: '1',
        name: 'React',
        category: 'TECHNICAL',
        proficiency: 'ADVANCED',
        userId: 'user-1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: '2',
        name: 'TypeScript',
        category: 'LANGUAGE',
        proficiency: 'ADVANCED',
        userId: 'user-1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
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
      render(<ClassicHtml {...mockProps} />);
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    it('renders email correctly', () => {
      render(<ClassicHtml {...mockProps} />);
      expect(screen.getByText('john@example.com')).toBeInTheDocument();
    });

    it('renders work history section', () => {
      render(<ClassicHtml {...mockProps} />);
      expect(screen.getByText('Work History')).toBeInTheDocument();
    });

    it('renders company and title', () => {
      render(<ClassicHtml {...mockProps} />);
      expect(screen.getByText('Acme Corp — Software Engineer')).toBeInTheDocument();
    });

    it('applies custom theme color', () => {
      render(<ClassicHtml {...mockProps} themeColor="#ff0000" />);
      const header = document.querySelector('header');
      expect(header).toHaveStyle({ borderBottom: '2px solid #ff0000' });
    });
  });

  describe('ModernHtml', () => {
    it('renders name correctly', () => {
      render(<ModernHtml {...mockProps} />);
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    it('renders work history section', () => {
      render(<ModernHtml {...mockProps} />);
      expect(screen.getByText('Work History')).toBeInTheDocument();
    });

    it('renders skills with category styling', () => {
      render(<ModernHtml {...mockProps} />);
      expect(screen.getByText('React')).toBeInTheDocument();
    });

    it('applies theme color to header accent', () => {
      render(<ModernHtml {...mockProps} themeColor="#10b981" />);
      // ModernHtml applies themeColor to the accent underline div inside header
      const header = document.querySelector('header');
      // Find the accent underline div (has height:2 and backgroundColor)
      const divs = header?.querySelectorAll('div');
      const accentUnderline = Array.from(divs ?? []).find(
        (div) => div.style.height === '2px' && div.style.backgroundColor === 'rgb(16, 185, 129)'
      );
      expect(accentUnderline).toBeDefined();
    });
  });

  describe('MinimalHtml', () => {
    it('renders name correctly', () => {
      render(<MinimalHtml {...mockProps} />);
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    it('renders work history section', () => {
      render(<MinimalHtml {...mockProps} />);
      expect(screen.getByText('Work History')).toBeInTheDocument();
    });

    it('renders education section', () => {
      render(<MinimalHtml {...mockProps} />);
      expect(screen.getByText('Education')).toBeInTheDocument();
    });

    it('applies custom font family', () => {
      render(<MinimalHtml {...mockProps} fontFamily="Georgia" />);
      // The container div should have the font family applied
      const container = document.querySelector('div[class="p-8"]');
      expect(container?.getAttribute('style')).toContain('Georgia');
    });
  });
});

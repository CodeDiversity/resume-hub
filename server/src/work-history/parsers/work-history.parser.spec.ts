import { WorkHistoryParser, ParsedWorkHistoryEntry } from './work-history.parser';

describe('WorkHistoryParser', () => {
  let parser: WorkHistoryParser;

  beforeEach(() => {
    parser = new WorkHistoryParser();
  });

  // ─── Date extraction ───────────────────────────────────

  describe('extractDates', () => {
    it('parses "Jan 2020 - Dec 2023"', () => {
      const result = parser.extractDates('Jan 2020 - Dec 2023');
      expect(result).toEqual({
        startDate: '2020-01-01',
        endDate: '2023-12-01',
      });
    });

    it('parses "January 2020 – December 2023" (full month, en-dash)', () => {
      const result = parser.extractDates('January 2020 – December 2023');
      expect(result).toEqual({
        startDate: '2020-01-01',
        endDate: '2023-12-01',
      });
    });

    it('parses "Oct 2018 - Present"', () => {
      const result = parser.extractDates('Oct 2018 - Present');
      expect(result).toEqual({
        startDate: '2018-10-01',
        endDate: null,
      });
    });

    it('parses "Sep 2019 - current" (case-insensitive)', () => {
      const result = parser.extractDates('Sep 2019 - current');
      expect(result).toEqual({
        startDate: '2019-09-01',
        endDate: null,
      });
    });

    it('parses "2020 - 2023"', () => {
      const result = parser.extractDates('2020 - 2023');
      expect(result).toEqual({
        startDate: '2020-01-01',
        endDate: '2023-12-01',
      });
    });

    it('parses "2020 - Present"', () => {
      const result = parser.extractDates('2020 - Present');
      expect(result).toEqual({
        startDate: '2020-01-01',
        endDate: null,
      });
    });

    it('parses "01/2020 - 12/2023"', () => {
      const result = parser.extractDates('01/2020 - 12/2023');
      expect(result).toEqual({
        startDate: '2020-01-01',
        endDate: '2023-12-01',
      });
    });

    it('parses "1/2020 - 6/2023" (single-digit month)', () => {
      const result = parser.extractDates('1/2020 - 6/2023');
      expect(result).toEqual({
        startDate: '2020-01-01',
        endDate: '2023-06-01',
      });
    });

    it('parses "Mar 2017 – Nov 2020" with em-dash', () => {
      const result = parser.extractDates('Mar 2017 — Nov 2020');
      expect(result).toEqual({
        startDate: '2017-03-01',
        endDate: '2020-11-01',
      });
    });

    it('returns empty for text without dates', () => {
      const result = parser.extractDates('Senior Software Engineer at Google');
      expect(result).toEqual({});
    });

    it('handles all month abbreviations correctly', () => {
      const months = [
        ['Jan', '01'], ['Feb', '02'], ['Mar', '03'], ['Apr', '04'],
        ['May', '05'], ['Jun', '06'], ['Jul', '07'], ['Aug', '08'],
        ['Sep', '09'], ['Oct', '10'], ['Nov', '11'], ['Dec', '12'],
      ];
      for (const [abbr, num] of months) {
        const result = parser.extractDates(`${abbr} 2020 - Present`);
        expect(result.startDate).toBe(`2020-${num}-01`);
      }
    });
  });

  // ─── LinkedIn format ───────────────────────────────────

  describe('LinkedIn format parsing', () => {
    it('parses a standard LinkedIn entry', () => {
      const text = `
Senior Software Engineer
Google · Full-time
Jan 2020 - Present · 3 yrs 2 mos
Mountain View, CA
      `;
      const entries = parser.parse(text);
      expect(entries).toHaveLength(1);
      expect(entries[0]).toMatchObject({
        title: 'Senior Software Engineer',
        company: 'Google',
        startDate: '2020-01-01',
        endDate: null,
        location: 'Mountain View, CA',
      });
      expect(entries[0].confidence).toBeGreaterThanOrEqual(70);
    });

    it('parses multiple LinkedIn entries', () => {
      const text = `
Experience

Senior Software Engineer
Google · Full-time
Jan 2022 - Present · 2 yrs
Mountain View, CA

Software Engineer
Meta · Full-time
Jun 2019 - Dec 2021 · 2 yrs 7 mos
Menlo Park, CA

Junior Developer
Startup Inc · Full-time
Mar 2017 - May 2019 · 2 yrs 2 mos
San Francisco, CA
      `;
      const entries = parser.parse(text);
      expect(entries).toHaveLength(3);
      expect(entries.map((e) => e.company)).toEqual(
        expect.arrayContaining(['Google', 'Meta', 'Startup Inc']),
      );
    });

    it('parses LinkedIn entry without location', () => {
      const text = `
Backend Developer
Netflix · Full-time
Mar 2021 - Present · 2 yrs
      `;
      const entries = parser.parse(text);
      expect(entries).toHaveLength(1);
      expect(entries[0].company).toBe('Netflix');
      expect(entries[0].title).toBe('Backend Developer');
    });

    it('handles LinkedIn Part-time and Contract types', () => {
      const text = `
Data Analyst
Consulting Corp · Contract
Feb 2020 - Aug 2020 · 6 mos
Remote
      `;
      const entries = parser.parse(text);
      expect(entries).toHaveLength(1);
      expect(entries[0].company).toBe('Consulting Corp');
      expect(entries[0].location).toBe('Remote');
    });
  });

  // ─── Traditional resume format ─────────────────────────

  describe('Traditional resume format parsing', () => {
    it('parses "Title at Company" format', () => {
      const text = `
Senior Engineer at Google
Jan 2020 - Present
Mountain View, CA
- Built distributed systems
- Led team of 5 engineers
      `;
      const entries = parser.parse(text);
      expect(entries).toHaveLength(1);
      expect(entries[0]).toMatchObject({
        title: 'Senior Engineer',
        company: 'Google',
        startDate: '2020-01-01',
        endDate: null,
      });
    });

    it('parses pipe-separated header', () => {
      const text = `
Senior Engineer | Google | San Francisco, CA
January 2020 - Present
- Built scalable APIs
      `;
      const entries = parser.parse(text);
      expect(entries).toHaveLength(1);
      expect(entries[0].title).toBe('Senior Engineer');
      expect(entries[0].company).toBe('Google');
    });

    it('parses "Company – Title" format', () => {
      const text = `
Google – Senior Software Engineer
Jan 2020 - Dec 2023
- Developed microservices
      `;
      const entries = parser.parse(text);
      expect(entries).toHaveLength(1);
      expect(entries[0].company).toBe('Google');
      expect(entries[0].title).toBe('Senior Software Engineer');
    });

    it('parses two-line title/company', () => {
      const text = `
Senior Software Engineer
Google Inc.
January 2020 - Present
San Francisco, CA
- Architected backend systems
      `;
      const entries = parser.parse(text);
      expect(entries).toHaveLength(1);
      expect(entries[0].title).toBe('Senior Software Engineer');
      expect(entries[0].company).toBe('Google Inc.');
    });

    it('parses multiple traditional entries separated by blank lines', () => {
      const text = `
Senior Engineer at Google
2020 - 2023
- Built APIs

Software Developer at Amazon
2017 - 2019
- Developed services
      `;
      const entries = parser.parse(text);
      expect(entries).toHaveLength(2);
    });
  });

  // ─── "to" separator and inline dates ────────────────────

  describe('"to" date separator format', () => {
    it('parses "September 2012 to May 2016" dates', () => {
      const result = parser.extractDates('IT Consultant September 2012 to May 2016');
      expect(result).toEqual({
        startDate: '2012-09-01',
        endDate: '2016-05-01',
      });
    });

    it('parses "Jan 2020 to Present"', () => {
      const result = parser.extractDates('Jan 2020 to Present');
      expect(result).toEqual({
        startDate: '2020-01-01',
        endDate: null,
      });
    });

    it('parses "2020 to 2023"', () => {
      const result = parser.extractDates('2020 to 2023');
      expect(result).toEqual({
        startDate: '2020-01-01',
        endDate: '2023-12-01',
      });
    });

    it('parses a full resume with "to" separator and title+date on same line', () => {
      const text = `
BioImpacts Journal Faridabad, New Deli
IT Consultant September 2012 to May 2016
• Provided technical support for journal editors in clear and concise manner
• Integrated CrossRef and CrossMark with journal submission system
• Installed FOG cloning and imaging for 150 computers
      `;
      const entries = parser.parse(text);
      expect(entries).toHaveLength(1);
      expect(entries[0]).toMatchObject({
        title: 'IT Consultant',
        company: 'BioImpacts Journal Faridabad, New Deli',
        startDate: '2012-09-01',
        endDate: '2016-05-01',
      });
    });

    it('parses multiple entries with "to" separator from a full resume', () => {
      const text = `
Experience
BioImpacts Journal Faridabad, New Deli
IT Consultant September 2012 to May 2016
• Provided technical support for journal editors in clear and concise manner
• Integrated CrossRef and CrossMark with journal submission system
• Installed FOG cloning and imaging for 150 computers

Often Game Server https://oftennet.net/
Senior Java Developer, Senior System Administrator September 2013 to June 2015
• Setup required software on Ubuntu server
• Wrote extensions to server software in Java and various database technologies
• Organized Xenforo based forum using Nginx, cloudflare and php
      `;
      const entries = parser.parse(text);
      expect(entries).toHaveLength(2);

      const titles = entries.map((e) => e.title);
      expect(titles).toContain('IT Consultant');
      expect(titles).toEqual(
        expect.arrayContaining([
          expect.stringContaining('Java Developer'),
        ]),
      );
    });

    it('correctly strips date range from title+date line', () => {
      const text = `
Acme Corp
Software Developer January 2018 to December 2020
- Did stuff
      `;
      const entries = parser.parse(text);
      expect(entries).toHaveLength(1);
      expect(entries[0].title).toBe('Software Developer');
      expect(entries[0].company).toBe('Acme Corp');
    });
  });

  // ─── Edge cases ────────────────────────────────────────

  describe('Edge cases', () => {
    it('returns empty array for empty string', () => {
      expect(parser.parse('')).toEqual([]);
    });

    it('returns empty array for null/undefined input', () => {
      expect(parser.parse(null as any)).toEqual([]);
      expect(parser.parse(undefined as any)).toEqual([]);
    });

    it('returns empty array for text without work history', () => {
      const text = 'Hello world, this is just random text with no dates or jobs.';
      expect(parser.parse(text)).toEqual([]);
    });

    it('deduplicates identical entries', () => {
      const text = `
Senior Engineer at Google
Jan 2020 - Present

Senior Engineer at Google
Jan 2020 - Present
      `;
      const entries = parser.parse(text);
      expect(entries).toHaveLength(1);
    });

    it('handles Windows line endings', () => {
      const text = 'Senior Engineer at Google\r\nJan 2020 - Present\r\n- Built systems';
      const entries = parser.parse(text);
      expect(entries).toHaveLength(1);
    });

    it('does not break when called multiple times (no global regex state leak)', () => {
      const text = `
Senior Engineer at Google
Oct 2020 - Present
      `;
      const first = parser.parse(text);
      const second = parser.parse(text);
      expect(first).toEqual(second);
      expect(first[0].startDate).toBe('2020-10-01');
    });
  });

  // ─── Confidence scoring ────────────────────────────────

  describe('Confidence scoring', () => {
    it('assigns higher confidence to entries with more details', () => {
      const sparse = `
Developer at Acme
2020 - 2021
      `;
      const detailed = `
Senior Software Engineer
Google · Full-time
Jan 2020 - Present · 3 yrs
Mountain View, CA
- Led team of 10 engineers
- Built scalable microservices
- Improved latency by 40%
      `;
      const sparseEntries = parser.parse(sparse);
      const detailedEntries = parser.parse(detailed);

      expect(detailedEntries[0].confidence).toBeGreaterThan(
        sparseEntries[0].confidence,
      );
    });
  });

  // ─── splitIntoBlocks ──────────────────────────────────

  describe('splitIntoBlocks', () => {
    it('strips section headers and splits on blank lines', () => {
      const text = `
Experience:

Senior Engineer at Google
Jan 2020 - Present

Developer at Meta
2018 - 2019
      `;
      const blocks = parser.splitIntoBlocks(text);
      expect(blocks.length).toBeGreaterThanOrEqual(2);
    });

    it('skips blocks without date references', () => {
      const text = `
Some random text here with no dates

Senior Engineer at Google
2020 - 2023
      `;
      const blocks = parser.splitIntoBlocks(text);
      expect(blocks).toHaveLength(1);
      expect(blocks[0]).toContain('Google');
    });
  });
});

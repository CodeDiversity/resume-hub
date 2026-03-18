import type { LegalPageContent } from '@/features/legal/content/privacyPolicyContent'

export const termsOfServiceContent: LegalPageContent = {
  title: 'Terms of Service',
  intro:
    'These terms govern your use of Resume Hub, including your responsibilities when storing resume content, importing job descriptions, and sharing public resume links.',
  lastUpdated: 'March 18, 2026',
  sections: [
    {
      id: 'using-the-service',
      heading: 'Using the Service',
      summary: 'You may use Resume Hub only for lawful, professional resume and application workflow purposes.',
      body: [
        'You must provide accurate account information and keep your login credentials secure.',
        'You may use Resume Hub to organize your background, tailor resumes, review job descriptions, and manage application activity for legitimate personal or business purposes.',
        'You may not misuse the service, interfere with its operation, or attempt to access data or accounts that do not belong to you.',
      ],
    },
    {
      id: 'your-content',
      heading: 'Your Content',
      summary: 'You remain responsible for the materials you upload, generate, or publish through the app.',
      body: [
        'You retain responsibility for the accuracy, legality, and appropriateness of the resume content, job descriptions, and application records you store in Resume Hub.',
        'You must have the necessary rights to upload or publish any content you place in the product, including content exposed through a public resume link.',
        'Resume Hub may remove content or suspend access if material appears unlawful, abusive, or harmful to the service or other users.',
      ],
    },
    {
      id: 'availability-and-changes',
      heading: 'Availability and Changes',
      summary: 'We may update features, improve the product, or limit access when needed to operate the service safely.',
      body: [
        'We work to keep Resume Hub available, but we do not guarantee uninterrupted operation or that every feature will remain unchanged.',
        'Features may be modified, improved, or discontinued as the product evolves, including analysis, AI-assisted, and resume-building tools.',
        'We may suspend or restrict access to investigate misuse, resolve technical issues, or comply with legal obligations.',
      ],
    },
    {
      id: 'disclaimers-and-liability',
      heading: 'Disclaimers and Liability',
      summary: 'Resume Hub supports your workflow but does not guarantee interview outcomes or employment results.',
      body: [
        'Resume Hub is provided on an as-available basis. We do not promise that use of the product will result in interviews, offers, or any specific career outcome.',
        'AI-assisted outputs are provided as drafting or analysis aids only and may be incomplete, inaccurate, or unsuitable for your situation.',
        'You are responsible for reviewing generated or stored materials before sending them to employers or publishing them publicly.',
        'To the extent permitted by law, Resume Hub is not liable for indirect, incidental, special, consequential, or punitive damages arising from your use of the service.',
      ],
    },
    {
      id: 'ending-access',
      heading: 'Ending Access',
      summary: 'You can stop using the product at any time, and we may end access for misuse or legal reasons.',
      body: [
        'You may stop using Resume Hub at any time by discontinuing access to the service.',
        'We may suspend or terminate access if these terms are violated, if security is at risk, or if continued service is no longer feasible.',
        'Sections covering responsibility for content, disclaimers, liability, and other provisions that logically should survive termination will remain in effect after access ends.',
      ],
    },
  ],
}

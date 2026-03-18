export type LegalSection = {
  id: string
  heading: string
  summary: string
  body: string[]
}

export type LegalPageContent = {
  title: string
  intro: string
  lastUpdated: string
  sections: LegalSection[]
}

export const privacyPolicyContent: LegalPageContent = {
  title: 'Privacy Policy',
  intro:
    'This policy explains what Resume Hub collects, how we use that information to support resume tailoring, and the choices you have over your account data.',
  lastUpdated: 'March 18, 2026',
  sections: [
    {
      id: 'information-we-collect',
      heading: 'Information We Collect',
      summary: 'Account details, resume inputs, and job data you choose to store in the product.',
      body: [
        'When you create an account, we collect the contact details you provide, such as your email address and authentication credentials.',
        'We store the resume content, work history, projects, skills, education, training entries, job descriptions, and application notes that you add so the app can generate tailored resumes and related insights.',
        'If you publish a public resume link, we store the content needed to render that public page until you remove or replace it.',
      ],
    },
    {
      id: 'how-we-use-information',
      heading: 'How We Use Information',
      summary: 'We use your data to power resume building, job analysis, AI-assisted features, and account functionality.',
      body: [
        'Resume Hub uses the information in your account to help you organize experience, build resumes, compare your background against job descriptions, and keep track of applications.',
        'Some product features use AI-assisted processing to analyze job descriptions, suggest resume improvements, and help extract or organize the information you provide.',
        'When AI-assisted features are used, the outputs are generated from your inputs and should be reviewed by you before you rely on or publish them.',
        'We also use account and usage information to maintain the service, diagnose issues, prevent misuse, and improve product reliability.',
        'We do not use your content for unrelated marketing claims, payment profiling, or enterprise identity features that are not part of the product.',
      ],
    },
    {
      id: 'sharing-and-disclosure',
      heading: 'Sharing and Disclosure',
      summary: 'Your information is only shared when required to run the service or when you make it public.',
      body: [
        'We may share limited information with infrastructure or software providers that help us host the application and deliver core features on our behalf.',
        'A resume becomes publicly viewable only when you intentionally use the public resume feature and share its link.',
        'We may disclose information if required by law or if necessary to protect the security, rights, or operation of Resume Hub and its users.',
      ],
    },
    {
      id: 'retention-and-security',
      heading: 'Retention and Security',
      summary: 'We keep your data while your account is active and apply reasonable safeguards to protect it.',
      body: [
        'We retain account content for as long as it is needed to provide the service or comply with legal obligations.',
        'We use reasonable administrative, technical, and organizational measures to protect stored information, but no internet-based system can be guaranteed to be completely secure.',
        'You are responsible for maintaining the confidentiality of your login credentials and for reviewing the information you choose to store in the app.',
      ],
    },
    {
      id: 'your-choices',
      heading: 'Your Choices',
      summary: 'You can update stored content, manage public resume visibility, and contact us about privacy questions.',
      body: [
        'You may update or remove resume content and profile information inside your account at any time.',
        'If you no longer want a public resume to be visible, you should disable or replace the shared resume content from within the application.',
        'Questions about this Privacy Policy can be directed through the contact methods provided by Resume Hub for support and account requests.',
      ],
    },
  ],
}

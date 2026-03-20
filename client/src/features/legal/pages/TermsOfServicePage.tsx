import LegalPageLayout from '@/features/legal/components/LegalPageLayout'
import { termsOfServiceContent } from '@/features/legal/content/termsOfServiceContent'

const TermsOfServicePage = () => {
  return (
    <LegalPageLayout
      title={termsOfServiceContent.title}
      intro={termsOfServiceContent.intro}
      lastUpdated={termsOfServiceContent.lastUpdated}
      sections={termsOfServiceContent.sections}
      backHref="/login"
      backLabel="Return to login"
    />
  )
}

export default TermsOfServicePage

import LegalPageLayout from '@/features/legal/components/LegalPageLayout'
import { privacyPolicyContent } from '@/features/legal/content/privacyPolicyContent'

const PrivacyPolicyPage = () => {
  return (
    <LegalPageLayout
      title={privacyPolicyContent.title}
      intro={privacyPolicyContent.intro}
      lastUpdated={privacyPolicyContent.lastUpdated}
      sections={privacyPolicyContent.sections}
      backHref="/login"
      backLabel="Return to login"
    />
  )
}

export default PrivacyPolicyPage

import { StyleSheet } from '@react-pdf/renderer';
import { RESUME_STYLES } from '@/features/resumes/utils/resumeStyles';

export const pdfStyles = StyleSheet.create({
  page: {
    padding: RESUME_STYLES.SPACING.PAGE_PADDING,
    fontFamily: 'Roboto',
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    lineHeight: 1.5,
    color: RESUME_STYLES.COLORS.TEXT_PRIMARY,
  },
  senderName: {
    fontSize: RESUME_STYLES.FONT_SIZES.NAME,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  contactInfo: {
    fontSize: RESUME_STYLES.FONT_SIZES.SUBTITLE,
    marginBottom: 2,
  },
  contactPartsContainer: {
    marginBottom: 2,
  },
  contactPart: {
    fontSize: RESUME_STYLES.FONT_SIZES.SUBTITLE,
    lineHeight: 1.4,
  },
  date: {
    fontSize: RESUME_STYLES.FONT_SIZES.SUBTITLE,
    textAlign: 'left',
    marginBottom: RESUME_STYLES.SPACING.SECTION_MB,
  },
  recipientCompany: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    marginBottom: RESUME_STYLES.SPACING.SECTION_MB,
  },
  salutation: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    fontWeight: 'bold',
    marginBottom: RESUME_STYLES.SPACING.ITEM_MB,
  },
  paragraph: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    lineHeight: 1.5,
    marginBottom: RESUME_STYLES.SPACING.ITEM_MB,
    textAlign: 'justify',
  },
  closing: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    lineHeight: 1.5,
    marginBottom: RESUME_STYLES.SPACING.ITEM_MB,
    textAlign: 'justify',
  },
  signature: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    marginTop: 'auto',
  },
});

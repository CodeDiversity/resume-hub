import { StyleSheet, Font } from '@react-pdf/renderer';
import { RESUME_STYLES } from '@/features/resumes/utils/resumeStyles';

// Register fonts
Font.register({
  family: RESUME_STYLES.FONT_FAMILY,
  fonts: [
    { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Mu4mxP.ttf', fontWeight: 'normal' },
    { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOlCnqEu92Fr1MmWUlfBBc9.ttf', fontWeight: 'bold' },
  ],
});

export const pdfStyles = StyleSheet.create({
  page: {
    padding: RESUME_STYLES.SPACING.PAGE_PADDING,
    fontFamily: RESUME_STYLES.FONT_FAMILY,
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    lineHeight: 1.5,
    color: RESUME_STYLES.COLORS.TEXT_PRIMARY,
  },
  header: {
    marginBottom: RESUME_STYLES.SPACING.HEADER_MB,
    textAlign: 'center',
  },
  name: {
    fontSize: RESUME_STYLES.FONT_SIZES.NAME,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  contact: {
    fontSize: RESUME_STYLES.FONT_SIZES.SMALL,
    color: RESUME_STYLES.COLORS.TEXT_SECONDARY,
  },
  target: {
    fontSize: RESUME_STYLES.FONT_SIZES.SUBTITLE,
    color: RESUME_STYLES.COLORS.TEXT_MUTED,
    marginTop: 4,
  },
  section: {
    marginBottom: RESUME_STYLES.SPACING.SECTION_MB,
  },
  sectionTitle: {
    fontSize: RESUME_STYLES.FONT_SIZES.SECTION_TITLE,
    fontWeight: 'bold',
    borderBottomWidth: 1,
    borderBottomColor: RESUME_STYLES.COLORS.BORDER,
    paddingBottom: 4,
    marginBottom: 8,
  },
  bullet: {
    flexDirection: 'row',
    marginBottom: RESUME_STYLES.SPACING.BULLET_MB,
    paddingLeft: 10,
  },
  bulletDot: {
    width: 10,
  },
  bulletText: {
    flex: 1,
    textAlign: 'justify',
  },
  // Project styles
  projectItem: {
    marginBottom: RESUME_STYLES.SPACING.ITEM_MB,
  },
  projectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  projectName: {
    fontSize: RESUME_STYLES.FONT_SIZES.SUBTITLE,
    fontWeight: 'bold',
  },
  projectDate: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    color: RESUME_STYLES.COLORS.TEXT_SECONDARY,
  },
  projectDescription: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    color: RESUME_STYLES.COLORS.TEXT_PRIMARY,
    marginBottom: 4,
  },
  projectHighlight: {
    flexDirection: 'row',
    marginBottom: 2,
    paddingLeft: 8,
  },
  projectHighlightDot: {
    width: 8,
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
  },
  projectHighlightText: {
    flex: 1,
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    textAlign: 'justify',
  },
  // Skill styles
  skillCategory: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    fontWeight: 'bold',
    marginBottom: 4,
    marginTop: 8,
  },
  skillList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  skillItem: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    marginRight: 8,
    marginBottom: 4,
    color: RESUME_STYLES.COLORS.TEXT_PRIMARY,
  },
  skillSeparator: {
    marginRight: 8,
  },
  // Education styles
  educationItem: {
    marginBottom: RESUME_STYLES.SPACING.ITEM_MB,
  },
  educationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  educationSchool: {
    fontSize: RESUME_STYLES.FONT_SIZES.SUBTITLE,
    fontWeight: 'bold',
  },
  educationDate: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    color: RESUME_STYLES.COLORS.TEXT_SECONDARY,
  },
  educationDegree: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    color: RESUME_STYLES.COLORS.TEXT_PRIMARY,
  },
  // Training styles
  trainingItem: {
    marginBottom: RESUME_STYLES.SPACING.ITEM_MB,
  },
  trainingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  trainingCourse: {
    fontSize: RESUME_STYLES.FONT_SIZES.SUBTITLE,
    fontWeight: 'bold',
  },
  trainingDate: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    color: RESUME_STYLES.COLORS.TEXT_SECONDARY,
  },
  trainingProvider: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    color: RESUME_STYLES.COLORS.TEXT_PRIMARY,
  },
  // Work History styles
  workHistoryItem: {
    marginBottom: RESUME_STYLES.SPACING.ITEM_MB,
  },
  workHistoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  workHistoryTitle: {
    fontSize: RESUME_STYLES.FONT_SIZES.SUBTITLE,
    fontWeight: 'bold',
  },
  workHistoryDate: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    color: RESUME_STYLES.COLORS.TEXT_SECONDARY,
  },
  workHistoryLocation: {
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    color: RESUME_STYLES.COLORS.TEXT_SECONDARY,
    marginBottom: 4,
  },
});

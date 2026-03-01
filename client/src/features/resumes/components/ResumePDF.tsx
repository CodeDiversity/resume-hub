import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';
import type { Bullet } from '../../../services/bullets';
import type { Job } from '../../../services/jobs';

// Register fonts
Font.register({
  family: 'Helvetica',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Mu4mxP.ttf', fontWeight: 'normal' },
    { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOlCnqEu92Fr1MmWUlfBBc9.ttf', fontWeight: 'bold' },
  ],
});

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 11,
    lineHeight: 1.5,
  },
  header: {
    marginBottom: 20,
    textAlign: 'center',
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  contact: {
    fontSize: 10,
    color: '#666',
  },
  target: {
    fontSize: 10,
    color: '#888',
    marginTop: 4,
  },
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    paddingBottom: 4,
    marginBottom: 8,
  },
  bullet: {
    flexDirection: 'row',
    marginBottom: 4,
    paddingLeft: 10,
  },
  bulletDot: {
    width: 10,
  },
  bulletText: {
    flex: 1,
    textAlign: 'justify',
  },
});

interface ResumePDFProps {
  name: string;
  job?: Job;
  bullets: Bullet[];
  sections: Array<{ title: string; bulletIds: string[]; visible?: boolean }>;
}

export default function ResumePDF({ name, job, bullets, sections }: ResumePDFProps) {
  const bulletMap = new Map(bullets.map((b) => [b.id, b]));

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{name || 'Your Name'}</Text>
          <Text style={styles.contact}>
            your.email@example.com | (555) 123-4567 | City, State
          </Text>
          {job && (
            <Text style={styles.target}>
              Target: {job.title} at {job.company}
            </Text>
          )}
        </View>

        {/* Sections */}
        {sections
          .filter((section) => section.visible !== false)
          .map((section, index) => {
          const sectionBullets = section.bulletIds
            .map((id) => bulletMap.get(id))
            .filter(Boolean) as Bullet[];

          if (sectionBullets.length === 0) return null;

          return (
            <View key={index} style={styles.section}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              {sectionBullets.map((bullet) => (
                <View key={bullet.id} style={styles.bullet}>
                  <Text style={styles.bulletDot}>•</Text>
                  <Text style={styles.bulletText}>{bullet.text}</Text>
                </View>
              ))}
            </View>
          );
        })}
      </Page>
    </Document>
  );
}

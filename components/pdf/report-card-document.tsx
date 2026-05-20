import {
  Document,
  Image,
  Page,
  StyleSheet,
  Text,
  View
} from "@react-pdf/renderer";
import path from "node:path";

type ReportResult = {
  student: {
    firstName: string;
    lastName: string;
    admissionNumber: string;
  };
  class: { name: string };
  academicYear: { name: string };
  term: { name: string };
  scores: {
    firstTest: number;
    secondTest: number;
    examScore: number;
    total: number;
    grade: string | null;
    subject: { name: string };
  }[];
  overallTotal: number;
  average: number;
  classRank: number | null;
  finalGrade: string | null;
  attendancePresent: number | null;
  attendanceTotal: number | null;
  conduct: number | null;
  teacherRemark: string | null;
  adminRemark: string | null;
  generalComment: string | null;
};

type ReportCardDocumentProps = {
  result: ReportResult;
};

const schoolLogoPath = path.join(
  process.cwd(),
  "public",
  "school-assets",
  "ango-logo-transparent.png"
);

const schoolStampPath = path.join(
  process.cwd(),
  "public",
  "school-assets",
  "ango-stamp-transparent-tilted-left-60.png"
);

const styles = StyleSheet.create({
  page: {
    padding: 32,
    fontSize: 10,
    color: "#0f172a",
    position: "relative"
  },
  watermark: {
    position: "absolute",
    top: 330,
    left: 120,
    fontSize: 52,
    color: "#e2e8f0",
    transform: "rotate(-30deg)"
  },
  header: {
    borderBottom: "2 solid #0f766e",
    paddingBottom: 12,
    marginBottom: 16,
    paddingRight: 92
  },
  schoolName: {
    fontSize: 22,
    fontWeight: 700,
    color: "#0f766e"
  },
  subtitle: {
    marginTop: 4,
    fontSize: 11
  },
  logo: {
    position: "absolute",
    top: 32,
    right: 32,
    width: 72,
    height: 72,
    objectFit: "contain"
  },
  section: {
    marginBottom: 14
  },
  row: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 6
  },
  cell: {
    flex: 1
  },
  label: {
    color: "#475569",
    fontSize: 8,
    marginBottom: 2
  },
  value: {
    fontSize: 10,
    fontWeight: 700
  },
  table: {
    border: "1 solid #cbd5e1",
    marginTop: 8
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: "1 solid #cbd5e1"
  },
  tableHeader: {
    backgroundColor: "#ecfeff",
    fontWeight: 700
  },
  subjectCol: {
    width: "34%",
    padding: 6,
    borderRight: "1 solid #cbd5e1"
  },
  scoreCol: {
    width: "13.2%",
    padding: 6,
    borderRight: "1 solid #cbd5e1",
    textAlign: "right"
  },
  gradeCol: {
    width: "13.2%",
    padding: 6
  },
  remarks: {
    border: "1 solid #cbd5e1",
    padding: 8,
    minHeight: 42,
    marginTop: 6
  },
  signatureRow: {
    flexDirection: "row",
    gap: 24,
    marginTop: 28
  },
  signatureBox: {
    flex: 1,
    borderTop: "1 solid #0f172a",
    paddingTop: 6,
    textAlign: "center"
  },
  stampArea: {
    flex: 1,
    minHeight: 86,
    position: "relative",
    alignItems: "center",
    justifyContent: "flex-end"
  },
  stampImage: {
    position: "absolute",
    top: -34,
    width: 112,
    height: 112,
    objectFit: "contain",
    opacity: 0.82
  },
  stampLabel: {
    width: "100%",
    borderTop: "1 solid #0f172a",
    paddingTop: 6,
    textAlign: "center"
  }
});

export function ReportCardDocument({ result }: ReportCardDocumentProps) {
  return (
    <Document title="Report Card">
      <Page size="A4" style={styles.page}>
        <Text style={styles.watermark}>PUBLISHED</Text>
        {/* React PDF Image does not expose browser alt text semantics. */}
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        <Image src={schoolLogoPath} style={styles.logo} />

        <View style={styles.header}>
          <Text style={styles.schoolName}>Ango Crystal Academy</Text>
          <Text style={styles.subtitle}>Official Student Report Card</Text>
        </View>

        <View style={styles.section}>
          <View style={styles.row}>
            <View style={styles.cell}>
              <Text style={styles.label}>Student</Text>
              <Text style={styles.value}>
                {result.student.firstName} {result.student.lastName}
              </Text>
            </View>
            <View style={styles.cell}>
              <Text style={styles.label}>Admission Number</Text>
              <Text style={styles.value}>{result.student.admissionNumber}</Text>
            </View>
            <View style={styles.cell}>
              <Text style={styles.label}>Class</Text>
              <Text style={styles.value}>{result.class.name}</Text>
            </View>
          </View>
          <View style={styles.row}>
            <View style={styles.cell}>
              <Text style={styles.label}>Academic Year</Text>
              <Text style={styles.value}>{result.academicYear.name}</Text>
            </View>
            <View style={styles.cell}>
              <Text style={styles.label}>Term</Text>
              <Text style={styles.value}>{result.term.name}</Text>
            </View>
            <View style={styles.cell}>
              <Text style={styles.label}>Attendance</Text>
              <Text style={styles.value}>
                {result.attendancePresent ?? "-"} / {result.attendanceTotal ?? "-"}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.value}>Academic Performance</Text>
          <View style={styles.table}>
            <View style={[styles.tableRow, styles.tableHeader]}>
              <Text style={styles.subjectCol}>Subject</Text>
              <Text style={styles.scoreCol}>1st Test</Text>
              <Text style={styles.scoreCol}>2nd Test</Text>
              <Text style={styles.scoreCol}>Exam</Text>
              <Text style={styles.scoreCol}>Total</Text>
              <Text style={styles.gradeCol}>Grade</Text>
            </View>
            {result.scores.map((score) => (
              <View style={styles.tableRow} key={score.subject.name}>
                <Text style={styles.subjectCol}>{score.subject.name}</Text>
                <Text style={styles.scoreCol}>{score.firstTest}</Text>
                <Text style={styles.scoreCol}>{score.secondTest}</Text>
                <Text style={styles.scoreCol}>{score.examScore}</Text>
                <Text style={styles.scoreCol}>{score.total}</Text>
                <Text style={styles.gradeCol}>{score.grade ?? "-"}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.row}>
            <View style={styles.cell}>
              <Text style={styles.label}>Overall Total</Text>
              <Text style={styles.value}>{result.overallTotal}</Text>
            </View>
            <View style={styles.cell}>
              <Text style={styles.label}>Average</Text>
              <Text style={styles.value}>{result.average.toFixed(2)}%</Text>
            </View>
            <View style={styles.cell}>
              <Text style={styles.label}>Class Ranking</Text>
              <Text style={styles.value}>{result.classRank ?? "-"}</Text>
            </View>
            <View style={styles.cell}>
              <Text style={styles.label}>Final Grade</Text>
              <Text style={styles.value}>{result.finalGrade ?? "-"}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.value}>Remarks</Text>
          <View style={styles.remarks}>
            <Text>Teacher: {result.teacherRemark ?? "-"}</Text>
            <Text>Admin/Principal: {result.adminRemark ?? "-"}</Text>
            <Text>General: {result.generalComment ?? "-"}</Text>
            <Text>Conduct: {result.conduct ? `${result.conduct} / 5` : "-"}</Text>
          </View>
        </View>

        <View style={styles.signatureRow}>
          <Text style={styles.signatureBox}>Signature</Text>
          <View style={styles.stampArea}>
            {/* React PDF Image does not expose browser alt text semantics. */}
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <Image src={schoolStampPath} style={styles.stampImage} />
            <Text style={styles.stampLabel}>Stamp</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}

import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

type StudentCredential = {
  firstName: string;
  lastName: string;
  admissionNumber: string;
  portalEmail: string | null;
  initialPassword: string | null;
  class: {
    name: string;
  };
};

type StudentCredentialsDocumentProps = {
  students: StudentCredential[];
  schoolName: string;
};

const styles = StyleSheet.create({
  page: {
    padding: 24,
    fontSize: 8,
    color: "#0f172a"
  },
  header: {
    marginBottom: 12,
    borderBottom: "1 solid #0f766e",
    paddingBottom: 8
  },
  title: {
    fontSize: 16,
    fontWeight: 700,
    color: "#0f766e"
  },
  subtitle: {
    marginTop: 3,
    color: "#475569"
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  card: {
    width: "48%",
    minHeight: 94,
    border: "1 dashed #94a3b8",
    padding: 8,
    justifyContent: "space-between"
  },
  name: {
    fontSize: 10,
    fontWeight: 700
  },
  line: {
    marginTop: 3
  },
  label: {
    color: "#475569"
  },
  warning: {
    marginTop: 5,
    fontSize: 7,
    color: "#b45309"
  }
});

export function StudentCredentialsDocument({
  students,
  schoolName
}: StudentCredentialsDocumentProps) {
  return (
    <Document title="Student Login Credentials">
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>{schoolName}</Text>
          <Text style={styles.subtitle}>
            Student result portal login slips. Cut along the dashed borders and
            attach to each student folder.
          </Text>
        </View>

        <View style={styles.grid}>
          {students.map((student) => (
            <View style={styles.card} key={student.admissionNumber}>
              <View>
                <Text style={styles.name}>
                  {student.firstName} {student.lastName}
                </Text>
                <Text style={styles.line}>
                  <Text style={styles.label}>Admission No: </Text>
                  {student.admissionNumber}
                </Text>
                <Text style={styles.line}>
                  <Text style={styles.label}>Class: </Text>
                  {student.class.name}
                </Text>
              </View>
              <View>
                <Text style={styles.line}>
                  <Text style={styles.label}>Login email: </Text>
                  {student.portalEmail ?? "Not generated"}
                </Text>
                <Text style={styles.line}>
                  <Text style={styles.label}>Password: </Text>
                  {student.initialPassword ?? "Not generated"}
                </Text>
                <Text style={styles.warning}>
                  Keep this slip private. Parents should use only this student&apos;s
                  login.
                </Text>
              </View>
            </View>
          ))}
        </View>
      </Page>
    </Document>
  );
}

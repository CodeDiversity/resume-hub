import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  type ChipProps,
  IconButton,
  Typography,
  Box,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import EventIcon from "@mui/icons-material/Event";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { InterviewModal } from "@/features/interviews/components/InterviewModal";
import {
  useGetInterviewsByApplicationQuery,
} from "@/features/interviews/interviewsApi";
import { EmptyState } from "@/features/applications/components/EmptyState";
import type { Application } from "@/services/applications";
import { useGetCoverLetterTemplatesQuery } from "@/features/coverLetters/coverLetterTemplatesApi";
import { CoverLetterPreviewModal } from "@/features/coverLetters/components/CoverLetterPreviewModal";

interface ApplicationListProps {
  applications: Application[];
  onDelete: (id: string) => void;
  onEdit: (application: Application) => void;
  onAdd?: () => void;
}

interface InterviewCountCellProps {
  application: Application;
  onClick: () => void;
}

function InterviewCountCell({ application, onClick }: InterviewCountCellProps) {
  const { data: interviews = [] } = useGetInterviewsByApplicationQuery(
    application.id,
    { skip: !application.id }
  );

  const interviewCount = interviews.length;

  if (interviewCount === 0) {
    return (
      <IconButton size="small" onClick={onClick}>
        <EventIcon />
      </IconButton>
    );
  }

  const roundLabel = interviewCount === 1 ? "round" : "rounds";

  return (
    <Chip
      label={`${interviewCount} ${roundLabel}`}
      color="primary"
      size="small"
      onClick={onClick}
      sx={{ mr: 1, cursor: "pointer" }}
    />
  );
}

const getStageColor = (stage: string) => {
  switch (stage) {
    case "APPLIED":
      return "info";
    case "INTERVIEW":
      return "warning";
    case "OFFER":
      return "success";
    case "REJECTED":
      return "error";
    case "GHOSTED":
      return "default";
    default:
      return "default";
  }
};

export function ApplicationList({
  applications,
  onDelete,
  onEdit,
  onAdd,
}: ApplicationListProps) {
  const [interviewModalOpen, setInterviewModalOpen] = useState(false);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [selectedAppForPreview, setSelectedAppForPreview] = useState<Application | null>(null);

  const { data: coverLetterTemplates = [] } = useGetCoverLetterTemplatesQuery();
  const templateNameMap = coverLetterTemplates.reduce((acc, t) => {
    acc[t.id] = `${t.category}: ${t.name}`;
    return acc;
  }, {} as Record<string, string>);

  // Sort applications by appliedDate descending (newest first)
  const sortedApplications = [...applications].sort(
    (a, b) =>
      new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime(),
  );

  if (sortedApplications.length === 0) {
    return (
      <EmptyState
        title="No applications yet"
        message="Start tracking your job applications by adding your first one."
        actionLabel="Add Application"
        onAction={onAdd}
      />
    );
  }

  return (
    <>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Company</TableCell>
              <TableCell>Stage</TableCell>
              <TableCell>Applied Date</TableCell>
              <TableCell>Notes</TableCell>
              <TableCell>Cover Letter</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedApplications.map((application) => (
              <TableRow key={application.id} hover>
                <TableCell>{application.job.title}</TableCell>
                <TableCell>{application.job.company}</TableCell>
                <TableCell>
                  <Chip
                    label={application.stage}
                    color={
                      getStageColor(application.stage) as ChipProps["color"]
                    }
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  {new Date(application.appliedDate).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <Typography
                    variant="body2"
                    sx={{
                      maxWidth: 200,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {application.notes || "-"}
                  </Typography>
                </TableCell>
                <TableCell>
                  {application.coverLetterId ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2">{templateNameMap[application.coverLetterId]}</Typography>
                      <IconButton
                        size="small"
                        onClick={() => {
                          setSelectedAppForPreview(application);
                          setPreviewModalOpen(true);
                        }}
                      >
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary">—</Typography>
                  )}
                </TableCell>
                <TableCell align="right">
                  <>
                    {application.stage === "INTERVIEW" && (
                      <InterviewCountCell
                        application={application}
                        onClick={() => {
                          setSelectedAppId(application.id);
                          setSelectedApplication(application);
                          setInterviewModalOpen(true);
                        }}
                      />
                    )}
                    <IconButton
                      size="small"
                      onClick={() => onEdit(application)}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => onDelete(application.id)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <InterviewModal
        open={interviewModalOpen}
        onClose={() => setInterviewModalOpen(false)}
        applicationId={selectedAppId || ""}
        applicationStage="INTERVIEW"
        applicationJobTitle={selectedApplication?.job.title}
        applicationCompany={selectedApplication?.job.company}
      />
      {selectedAppForPreview && selectedAppForPreview.coverLetterId && (
        <CoverLetterPreviewModal
          open={previewModalOpen}
          onClose={() => setPreviewModalOpen(false)}
          application={selectedAppForPreview}
          coverLetterTemplate={coverLetterTemplates.find(t => t.id === selectedAppForPreview.coverLetterId)!}
        />
      )}
    </>
  );
}

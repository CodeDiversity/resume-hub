import { useState } from "react";
import { useDispatch } from "react-redux";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  Button,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import {
  useGetInterviewsByApplicationQuery,
  useCreateInterviewMutation,
  useUpdateInterviewMutation,
} from "@/features/interviews/interviewsApi";
import { InterviewList } from "@/features/interviews/components/InterviewList";
import { InterviewForm } from "@/features/interviews/components/InterviewForm";
import { showSnackbar } from "@/features/ui/uiSlice";
import type { Interview, CreateInterviewDto, UpdateInterviewDto } from "@/features/interviews/types";

interface InterviewModalProps {
  open: boolean;
  onClose: () => void;
  applicationId: string;
  applicationStage: string;
  applicationJobTitle?: string;
  applicationCompany?: string;
}

export function InterviewModal({
  open,
  onClose,
  applicationId,
  applicationJobTitle,
  applicationCompany,
}: InterviewModalProps) {
  const dispatch = useDispatch();
  const [editingInterview, setEditingInterview] = useState<
    Interview | undefined
  >(undefined);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const { data: interviews = [], isLoading } =
    useGetInterviewsByApplicationQuery(applicationId, {
      skip: !applicationId,
    });
  const [createInterview] = useCreateInterviewMutation();
  const [updateInterview] = useUpdateInterviewMutation();

  const handleAddNew = () => {
    setEditingInterview(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (interview: Interview) => {
    setEditingInterview(interview);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (data: CreateInterviewDto | UpdateInterviewDto) => {
    try {
      if (editingInterview) {
        await updateInterview({
          id: editingInterview.id,
          applicationId,
          data: data as UpdateInterviewDto,
        }).unwrap();
        dispatch(
          showSnackbar({
            message: "Interview updated successfully",
            severity: "success",
          })
        );
      } else {
        await createInterview({
          applicationId,
          data: data as CreateInterviewDto,
        }).unwrap();
        dispatch(
          showSnackbar({
            message: "Interview added successfully",
            severity: "success",
          })
        );
      }
      setIsFormOpen(false);
      setEditingInterview(undefined);
    } catch {
      dispatch(
        showSnackbar({
          message: editingInterview
            ? "Failed to update interview"
            : "Failed to add interview",
          severity: "error",
        })
      );
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingInterview(undefined);
  };

  const dialogTitle = applicationJobTitle && applicationCompany
    ? `Interviews for ${applicationJobTitle} at ${applicationCompany}`
    : "Interviews";

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{dialogTitle}</DialogTitle>
      <DialogContent>
        <Box sx={{ mb: 2 }}>
          {isLoading ? (
            <Typography variant="body2" color="text.secondary">
              Loading...
            </Typography>
          ) : interviews.length === 0 ? (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                py: 4,
                px: 2,
              }}
            >
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                No interviews yet
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleAddNew}
              >
                Add Interview
              </Button>
            </Box>
          ) : (
            <>
              <InterviewList
                interviews={interviews}
                onEdit={handleEdit}
                onAddNew={handleAddNew}
              />
            </>
          )}
        </Box>

        {isFormOpen && (
          <InterviewForm
            open={isFormOpen}
            onClose={handleCloseForm}
            onSubmit={handleFormSubmit}
            interview={editingInterview}
            applicationId={applicationId}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

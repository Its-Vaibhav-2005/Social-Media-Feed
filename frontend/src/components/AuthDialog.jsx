import { Link as RouterLink } from "react-router-dom";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";

export default function AuthDialog({ open, message, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>Account required</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary">
          {message || "Sign in with your email and password to create posts, like, and comment."}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button onClick={onClose} variant="outlined" size="small">
          Cancel
        </Button>
        <Button component={RouterLink} to="/login" variant="outlined" size="small" onClick={onClose}>
          Log in
        </Button>
        <Button component={RouterLink} to="/signup" variant="contained" size="small" onClick={onClose}>
          Sign up
        </Button>
      </DialogActions>
    </Dialog>
  );
}

import { useRef, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Collapse,
  Divider,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import LinkOutlinedIcon from "@mui/icons-material/LinkOutlined";
import CloseIcon from "@mui/icons-material/Close";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import { apiRequest } from "../api/client";
import { getInitials } from "../utils/formatTime";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp", "image/gif"];

export default function CreatePostCard({ user, onPostCreated, embedded = false }) {
  const fileInputRef = useRef(null);
  const [text, setText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageData, setImageData] = useState("");
  const [showUrlField, setShowUrlField] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const activeImage = imageData || imageUrl.trim();
  const canSubmit = Boolean(text.trim() || activeImage) && !submitting;

  const handleFileChange = (event) => {
    setError("");
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Upload a PNG, JPG, WebP, or GIF image.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setError("Image file must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageData(reader.result);
        setImageUrl("");
        setShowUrlField(false);
      }
    };
    reader.onerror = () => {
      setError("Could not read the selected image file.");
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const clearImage = () => {
    setImageData("");
    setImageUrl("");
    setShowUrlField(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!text.trim() && !activeImage) {
      setError("Enter text, attach an image, or provide both before posting.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest("/api/posts", {
        method: "POST",
        body: JSON.stringify({
          text: text.trim(),
          image: activeImage,
        }),
      });
      setText("");
      clearImage();
      setSuccess("Post published to the feed.");
      onPostCreated(data.post);
      window.setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.message || "Could not publish post.");
    } finally {
      setSubmitting(false);
    }
  };

  const content = (
      <CardContent sx={{ p: embedded ? 0 : { xs: 2, sm: 2.5 }, "&:last-child": { pb: embedded ? 0 : { xs: 2, sm: 2.5 } } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
          <Stack direction="row" spacing={1.25} alignItems="center">
            <Avatar
              variant="rounded"
              sx={{
                width: 34,
                height: 34,
                fontSize: "0.78rem",
                fontWeight: 700,
                bgcolor: "#0B63CE",
                borderRadius: "6px",
              }}
            >
              {getInitials(user.username)}
            </Avatar>
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                Create Post
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Posting as @{user.username}
              </Typography>
            </Box>
          </Stack>
          <Typography variant="caption" color="text.secondary">
            Text, image, or both
          </Typography>
        </Stack>

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            multiline
            minRows={3}
            maxRows={8}
            placeholder="Share an update, note, or photo caption..."
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (error) setError("");
            }}
            inputProps={{ maxLength: 2000 }}
          />

          <Collapse in={showUrlField}>
            <TextField
              fullWidth
              size="small"
              label="Image URL"
              placeholder="https://example.com/photo.jpg"
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                setImageData("");
                if (error) setError("");
              }}
              sx={{ mt: 1.5 }}
            />
          </Collapse>

          {activeImage && (
            <Box
              sx={{
                mt: 1.5,
                position: "relative",
                border: "1px solid #E2E8F0",
                borderRadius: "6px",
                overflow: "hidden",
                backgroundColor: "#F8FAFC",
              }}
            >
              <Box
                component="img"
                src={activeImage}
                alt="Selected post attachment preview"
                sx={{
                  width: "100%",
                  maxHeight: 300,
                  objectFit: "cover",
                }}
              />
              <IconButton
                size="small"
                aria-label="Remove attached image"
                onClick={clearImage}
                sx={{
                  position: "absolute",
                  top: 8,
                  right: 8,
                  backgroundColor: "rgba(15, 23, 42, 0.78)",
                  color: "#FFFFFF",
                  borderRadius: "6px",
                  "&:hover": { backgroundColor: "#0F172A" },
                }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
          )}

          {error && (
            <Alert severity="error" sx={{ mt: 1.5, borderRadius: "6px" }}>
              {error}
            </Alert>
          )}
          {success && (
            <Alert severity="success" sx={{ mt: 1.5, borderRadius: "6px" }}>
              {success}
            </Alert>
          )}

          <Divider sx={{ my: 1.5 }} />

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", sm: "center" }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                hidden
                onChange={handleFileChange}
              />
              <Button
                type="button"
                variant="outlined"
                size="small"
                startIcon={<ImageOutlinedIcon fontSize="small" />}
                onClick={() => fileInputRef.current?.click()}
              >
                Upload image
              </Button>
              <Button
                type="button"
                variant="outlined"
                size="small"
                startIcon={<LinkOutlinedIcon fontSize="small" />}
                onClick={() => setShowUrlField((prev) => !prev)}
              >
                {showUrlField ? "Hide URL" : "Image URL"}
              </Button>
            </Stack>

            <Stack direction="row" spacing={1.5} alignItems="center" justifyContent="flex-end">
              <Typography variant="caption" color="text.secondary">
                {text.length}/2000
              </Typography>
              <Button
                type="submit"
                variant="contained"
                size="small"
                disabled={!canSubmit}
                endIcon={<SendOutlinedIcon fontSize="small" />}
              >
                {submitting ? "Posting..." : "Post"}
              </Button>
            </Stack>
          </Stack>
        </Box>
      </CardContent>
  );

  if (embedded) {
    return content;
  }

  return <Card>{content}</Card>;
}

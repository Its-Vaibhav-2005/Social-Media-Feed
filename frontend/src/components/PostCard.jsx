import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Collapse,
  Dialog,
  DialogContent,
  Divider,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import { apiRequest } from "../api/client";
import { formatFullDate, formatRelativeTime } from "../utils/formatTime";

export default function PostCard({
  post,
  currentUser,
  onPostUpdated,
  onRequireAuth,
  footerSlot = null,
}) {
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [likesOpen, setLikesOpen] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [likePending, setLikePending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [actionError, setActionError] = useState("");
  const [imagePreviewOpen, setImagePreviewOpen] = useState(false);

  const likes = Array.isArray(post.likes) ? post.likes : [];
  const comments = Array.isArray(post.comments) ? post.comments : [];
  const hasLiked = Boolean(currentUser && likes.includes(currentUser.username));

  const handleToggleLike = async () => {
    if (!currentUser) {
      onRequireAuth("Log in or create an account to like posts.");
      return;
    }
    if (likePending) return;

    setActionError("");
    setLikePending(true);

    const optimisticLikes = hasLiked
      ? likes.filter((name) => name !== currentUser.username)
      : [...likes, currentUser.username];
    onPostUpdated({
      ...post,
      likes: optimisticLikes,
      likesCount: optimisticLikes.length,
    });

    try {
      const data = await apiRequest(`/api/posts/${post.id}/like`, {
        method: "POST",
      });
      onPostUpdated(data.post);
    } catch (err) {
      onPostUpdated(post);
      setActionError(err.message || "Could not update like.");
    } finally {
      setLikePending(false);
    }
  };

  const handleAddComment = async (event) => {
    event.preventDefault();
    if (!currentUser) {
      onRequireAuth("Log in or create an account to comment on posts.");
      return;
    }

    const trimmed = commentText.trim();
    if (!trimmed) {
      setActionError("Comment text cannot be empty.");
      return;
    }

    setActionError("");
    setCommentSubmitting(true);

    try {
      const data = await apiRequest(`/api/posts/${post.id}/comment`, {
        method: "POST",
        body: JSON.stringify({ text: trimmed }),
      });
      setCommentText("");
      setCommentsOpen(true);
      onPostUpdated(data.post);
    } catch (err) {
      setActionError(err.message || "Could not submit comment.");
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleSend = async () => {
    const shareUrl = `${window.location.origin}/?post=${post.id}`;
    const shareText = post.text ? `${post.text.slice(0, 120)}` : `Post by @${post.username}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: `Post by @${post.username}`, text: shareText, url: shareUrl });
        return;
      } catch (_e) {
        // User cancelled share or share API unavailable; fall back to clipboard copy.
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch (_e) {
      setActionError("Could not copy post link.");
    }
  };

  return (
    <Card component="article" id={`post-${post.id}`}>
      {/* Row 1: Image, Text, or Both */}
      <Box sx={{ p: post.image && !post.text ? 0 : { xs: 2, sm: 2.25 }, pb: post.image && post.text ? 2 : undefined }}>
        {post.text && (
          <Typography
            variant="body1"
            sx={{
              color: "#0F172A",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              mb: post.image ? 1.5 : 0,
            }}
          >
            {post.text}
          </Typography>
        )}

        {post.image && (
          <Box
            onClick={() => setImagePreviewOpen(true)}
            sx={{
              borderRadius: post.text ? "6px" : 0,
              overflow: "hidden",
              backgroundColor: "#F1F5F9",
              cursor: "zoom-in",
              border: post.text ? "1px solid #E2E8F0" : "none",
            }}
          >
            <Box
              component="img"
              src={post.image}
              alt={post.text ? `Image attached by ${post.username}` : `Image post by ${post.username}`}
              loading="lazy"
              sx={{
                width: "100%",
                maxHeight: 500,
                objectFit: "cover",
              }}
            />
          </Box>
        )}
      </Box>

      <Divider />

      {/* Row 2: Two Columns (Col 1: username + date/time stacked; Col 2: send, comment, like icon-buttons) */}
      <CardContent sx={{ px: { xs: 2, sm: 2.25 }, py: 1.25, "&:last-child": { pb: 1.25 } }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) auto",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          {/* Column 1: 2 stacked rows (username, date and time) */}
          <Stack spacing={0.25} sx={{ minWidth: 0 }}>
            <Typography
              variant="subtitle2"
              noWrap
              sx={{
                fontWeight: 700,
                color: "#0F172A",
                lineHeight: 1.25,
                fontSize: { xs: "0.82rem", sm: "0.875rem" },
              }}
            >
              @{post.username}
            </Typography>
            <Typography
              variant="caption"
              noWrap
              color="text.secondary"
              sx={{
                lineHeight: 1.25,
                fontSize: { xs: "0.7rem", sm: "0.75rem" },
              }}
            >
              {formatFullDate(post.createdAt)}
            </Typography>
          </Stack>

          {/* Column 2: Send, Comment, and Like icon buttons */}
          <Stack direction="row" spacing={{ xs: 0.25, sm: 0.5 }} alignItems="center" sx={{ flexShrink: 0 }}>
            <Tooltip title={copied ? "Link copied" : "Share post"}>
              <IconButton
                size="small"
                aria-label="Send or share post"
                onClick={handleSend}
                sx={{ color: copied ? "#15803D" : "#475569" }}
              >
                {copied ? <CheckIcon fontSize="small" /> : <SendOutlinedIcon fontSize="small" />}
              </IconButton>
            </Tooltip>

            <Stack direction="row" alignItems="center">
              <Tooltip title="Comments">
                <IconButton
                  size="small"
                  aria-label="Toggle comments"
                  onClick={() => setCommentsOpen((prev) => !prev)}
                  sx={{ color: commentsOpen ? "#0B63CE" : "#475569" }}
                >
                  <ChatBubbleOutlineIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Typography
                variant="caption"
                onClick={() => setCommentsOpen((prev) => !prev)}
                sx={{
                  fontWeight: 600,
                  color: "#475569",
                  cursor: "pointer",
                  minWidth: 14,
                  mr: 0.75,
                }}
              >
                {post.commentsCount}
              </Typography>
            </Stack>

            <Stack direction="row" alignItems="center">
              <Tooltip title={hasLiked ? "Unlike post" : "Like post"}>
                <IconButton
                  size="small"
                  aria-label={hasLiked ? "Unlike post" : "Like post"}
                  onClick={handleToggleLike}
                  sx={{ color: hasLiked ? "#DC2626" : "#475569" }}
                >
                  {hasLiked ? <FavoriteIcon fontSize="small" /> : <FavoriteBorderIcon fontSize="small" />}
                </IconButton>
              </Tooltip>
              <Tooltip title="Show who liked">
                <Typography
                  variant="caption"
                  onClick={() => setLikesOpen((prev) => !prev)}
                  sx={{
                    fontWeight: 600,
                    color: hasLiked ? "#DC2626" : "#475569",
                    cursor: "pointer",
                    minWidth: 14,
                  }}
                >
                  {post.likesCount}
                </Typography>
              </Tooltip>
            </Stack>
          </Stack>
        </Box>

        {footerSlot && (
          <Box sx={{ mt: 1.25, pt: 1.25, borderTop: "1px solid #F1F5F9" }}>{footerSlot}</Box>
        )}

        {actionError && (
          <Alert severity="error" sx={{ mt: 1.25, borderRadius: "6px" }}>
            {actionError}
          </Alert>
        )}

        <Collapse in={likesOpen}>
          <Box
            sx={{
              mt: 1.25,
              p: 1.25,
              borderRadius: "6px",
              backgroundColor: "#F8FAFC",
              border: "1px solid #E2E8F0",
            }}
          >
            <Typography
              variant="caption"
              sx={{ fontWeight: 600, color: "#0F172A", display: "block", mb: 0.5 }}
            >
              Liked by ({likes.length})
            </Typography>
            {likes.length > 0 ? (
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                {likes.map((name) => (
                  <Chip
                    key={name}
                    label={`@${name}`}
                    size="small"
                    variant="outlined"
                    sx={{ height: 22, fontSize: "0.74rem", backgroundColor: "#FFFFFF" }}
                  />
                ))}
              </Stack>
            ) : (
              <Typography variant="caption" color="text.secondary">
                No likes yet.
              </Typography>
            )}
          </Box>
        </Collapse>

        <Collapse in={commentsOpen}>
          <Box sx={{ mt: 1.5, pt: 1.25, borderTop: "1px solid #E2E8F0" }}>
            <Stack spacing={1} sx={{ mb: 1.25 }}>
              {comments.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No comments yet.
                </Typography>
              ) : (
                comments.map((comment, idx) => (
                  <Box
                    key={comment.id || `${comment.username}-${idx}`}
                    sx={{
                      p: 1.1,
                      borderRadius: "6px",
                      backgroundColor: "#F8FAFC",
                      border: "1px solid #E2E8F0",
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.25 }}>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: "#0F172A" }}>
                        @{comment.username}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatRelativeTime(comment.createdAt)}
                      </Typography>
                    </Stack>
                    <Typography variant="body2" sx={{ color: "#1E293B", whiteSpace: "pre-wrap" }}>
                      {comment.text}
                    </Typography>
                  </Box>
                ))
              )}
            </Stack>

            <Box component="form" onSubmit={handleAddComment}>
              <Stack direction="row" spacing={1} alignItems="center">
                <TextField
                  fullWidth
                  size="small"
                  placeholder={currentUser ? "Write a comment..." : "Log in to comment"}
                  value={commentText}
                  onChange={(e) => {
                    setCommentText(e.target.value);
                    if (actionError) setActionError("");
                  }}
                  inputProps={{ maxLength: 600 }}
                />
                <Tooltip title="Send comment">
                  <span>
                    <IconButton
                      type="submit"
                      color="primary"
                      aria-label="Submit comment"
                      disabled={commentSubmitting || (Boolean(currentUser) && !commentText.trim())}
                    >
                      <SendOutlinedIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
              </Stack>
            </Box>
          </Box>
        </Collapse>
      </CardContent>

      <Dialog
        open={imagePreviewOpen}
        onClose={() => setImagePreviewOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogContent sx={{ p: 1, position: "relative", backgroundColor: "#0F172A" }}>
          <IconButton
            aria-label="Close image preview"
            onClick={() => setImagePreviewOpen(false)}
            sx={{
              position: "absolute",
              top: 12,
              right: 12,
              color: "#FFFFFF",
              backgroundColor: "rgba(15, 23, 42, 0.72)",
              borderRadius: "6px",
              "&:hover": { backgroundColor: "#0F172A" },
            }}
          >
            <CloseIcon />
          </IconButton>
          {post.image && (
            <Box
              component="img"
              src={post.image}
              alt={`Full size image from ${post.username}`}
              sx={{
                width: "100%",
                maxHeight: "82vh",
                objectFit: "contain",
                mx: "auto",
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}

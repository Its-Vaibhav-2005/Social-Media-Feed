import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Collapse,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Stack,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import GridOnOutlinedIcon from "@mui/icons-material/GridOnOutlined";
import PhotoOutlinedIcon from "@mui/icons-material/PhotoOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import AddBoxOutlinedIcon from "@mui/icons-material/AddBoxOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import LinkOutlinedIcon from "@mui/icons-material/LinkOutlined";
import CloseIcon from "@mui/icons-material/Close";
import CheckIcon from "@mui/icons-material/Check";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { formatFullDate, formatRelativeTime, getInitials } from "../utils/formatTime";
import CreatePostCard from "../components/CreatePostCard";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp", "image/gif"];

export default function ProfilePage() {
  const { user, loading: authLoading, updateProfile } = useAuth();
  const editFileRef = useRef(null);

  // User posts & tab filter
  const [myPosts, setMyPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  // Profile editor modal
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileBanner, setProfileBanner] = useState("");

  // Create post modal
  const [createPostOpen, setCreatePostOpen] = useState(false);

  // Post detail modal (Instagram-style viewer)
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [commentSaving, setCommentSaving] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [likesOpen, setLikesOpen] = useState(false);
  const [copiedId, setCopiedId] = useState("");
  const [deletingId, setDeletingId] = useState("");

  // Edit post modal
  const [editingPost, setEditingPost] = useState(null);
  const [editText, setEditText] = useState("");
  const [editImage, setEditImage] = useState("");
  const [showEditUrl, setShowEditUrl] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState("");

  const selectedPost = useMemo(
    () => myPosts.find((p) => p.id === selectedPostId) || null,
    [myPosts, selectedPostId]
  );

  const visiblePosts = useMemo(() => {
    if (activeTab === "photos") return myPosts.filter((p) => Boolean(p.image));
    if (activeTab === "text") return myPosts.filter((p) => !p.image);
    return myPosts;
  }, [myPosts, activeTab]);

  // Real database totals for this profile (zero fake counters)
  const totalLikesReceived = useMemo(
    () => myPosts.reduce((sum, p) => sum + (p.likesCount || 0), 0),
    [myPosts]
  );
  const totalCommentsReceived = useMemo(
    () => myPosts.reduce((sum, p) => sum + (p.commentsCount || 0), 0),
    [myPosts]
  );

  const loadMyPosts = useCallback(async () => {
    if (!user) return;
    setPostsLoading(true);
    setPostsError("");
    try {
      const data = await apiRequest("/api/posts/mine");
      setMyPosts(Array.isArray(data.posts) ? data.posts : []);
    } catch (err) {
      setPostsError(err.message || "Could not load your posts.");
    } finally {
      setPostsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadMyPosts();
  }, [loadMyPosts]);

  if (authLoading) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: "center" }}>
        <CircularProgress size={28} />
      </Container>
    );
  }

  if (!user) {
    return (
      <Container maxWidth="xs" sx={{ py: 8, px: 2 }}>
        <Card>
          <CardContent sx={{ p: 3, textAlign: "center" }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              Sign in required
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
              Log in or create an account to view your profile, publish posts, and manage existing
              posts.
            </Typography>
            <Stack direction="row" spacing={1} justifyContent="center">
              <Button component={RouterLink} to="/login" variant="outlined" size="small">
                Log in
              </Button>
              <Button component={RouterLink} to="/signup" variant="contained" size="small">
                Sign up
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    );
  }

  const openEditProfile = () => {
    setUsername(user.username || "");
    setBio(user.bio || "");
    setCurrentPassword("");
    setNewPassword("");
    setProfileError("");
    setEditProfileOpen(true);
  };

  const handleProfileSave = async (event) => {
    event.preventDefault();
    setProfileError("");
    setProfileSaving(true);

    try {
      const payload = {
        username: username.trim(),
        bio: bio.trim(),
      };
      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }

      const updatedUser = await updateProfile(payload);
      setMyPosts((prev) => prev.map((p) => ({ ...p, username: updatedUser.username })));
      setEditProfileOpen(false);
      setProfileBanner("Profile updated.");
      window.setTimeout(() => setProfileBanner(""), 3000);
    } catch (err) {
      setProfileError(err.message || "Could not update profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePostCreated = (newPost) => {
    setMyPosts((prev) => [newPost, ...prev]);
    setCreatePostOpen(false);
  };

  const handlePostUpdated = (updatedPost) => {
    setMyPosts((prev) => prev.map((p) => (p.id === updatedPost.id ? updatedPost : p)));
  };

  const handleToggleLike = async (post) => {
    setDetailError("");
    const hasLiked = post.likes.includes(user.username);
    const optimisticLikes = hasLiked
      ? post.likes.filter((n) => n !== user.username)
      : [...post.likes, user.username];

    handlePostUpdated({ ...post, likes: optimisticLikes, likesCount: optimisticLikes.length });

    try {
      const data = await apiRequest(`/api/posts/${post.id}/like`, { method: "POST" });
      handlePostUpdated(data.post);
    } catch (err) {
      handlePostUpdated(post);
      setDetailError(err.message || "Could not update like.");
    }
  };

  const handleAddComment = async (event) => {
    event.preventDefault();
    if (!selectedPost) return;
    const trimmed = commentText.trim();
    if (!trimmed) {
      setDetailError("Comment cannot be empty.");
      return;
    }

    setDetailError("");
    setCommentSaving(true);
    try {
      const data = await apiRequest(`/api/posts/${selectedPost.id}/comment`, {
        method: "POST",
        body: JSON.stringify({ text: trimmed }),
      });
      setCommentText("");
      handlePostUpdated(data.post);
    } catch (err) {
      setDetailError(err.message || "Could not submit comment.");
    } finally {
      setCommentSaving(false);
    }
  };

  const handleShare = async (post) => {
    const shareUrl = `${window.location.origin}/?post=${post.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(post.id);
      window.setTimeout(() => setCopiedId(""), 1800);
    } catch (_e) {
      setDetailError("Could not copy post link.");
    }
  };

  const handleOpenEditPost = (post) => {
    setEditingPost(post);
    setEditText(post.text || "");
    setEditImage(post.image || "");
    setShowEditUrl(Boolean(post.image && !post.image.startsWith("data:")));
    setEditError("");
  };

  const handleEditFileChange = (event) => {
    setEditError("");
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setEditError("Upload a PNG, JPG, WebP, or GIF image.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setEditError("Image file must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setEditImage(reader.result);
        setShowEditUrl(false);
      }
    };
    reader.onerror = () => setEditError("Could not read image file.");
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleSaveEditPost = async (event) => {
    event.preventDefault();
    if (!editingPost) return;

    const trimmedText = editText.trim();
    const trimmedImage = editImage.trim();

    if (!trimmedText && !trimmedImage) {
      setEditError("A post must include text, an image, or both.");
      return;
    }

    setEditError("");
    setEditSaving(true);
    try {
      const data = await apiRequest(`/api/posts/${editingPost.id}`, {
        method: "PATCH",
        body: JSON.stringify({ text: trimmedText, image: trimmedImage }),
      });
      handlePostUpdated(data.post);
      setEditingPost(null);
    } catch (err) {
      setEditError(err.message || "Could not update post.");
    } finally {
      setEditSaving(false);
    }
  };

  const handleDeletePost = async (postId) => {
    if (deletingId) return;
    setDeletingId(postId);
    setPostsError("");
    try {
      await apiRequest(`/api/posts/${postId}`, { method: "DELETE" });
      setMyPosts((prev) => prev.filter((p) => p.id !== postId));
      if (selectedPostId === postId) {
        setSelectedPostId(null);
      }
    } catch (err) {
      setPostsError(err.message || "Could not delete post.");
      setDetailError(err.message || "Could not delete post.");
    } finally {
      setDeletingId("");
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: { xs: 2.5, sm: 4 }, px: { xs: 1.5, sm: 3 } }}>
      {profileBanner && (
        <Alert severity="success" sx={{ mb: 2, borderRadius: "6px" }}>
          {profileBanner}
        </Alert>
      )}

      {/* Instagram-style Profile Header */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "auto minmax(0, 1fr)", sm: "180px minmax(0, 1fr)" },
          columnGap: { xs: 2.5, sm: 5 },
          rowGap: 2,
          alignItems: "center",
          pb: { xs: 2.5, sm: 4 },
        }}
      >
        {/* Avatar Column */}
        <Box sx={{ display: "flex", justifyContent: { xs: "flex-start", sm: "center" } }}>
          <Avatar
            sx={{
              width: { xs: 76, sm: 132 },
              height: { xs: 76, sm: 132 },
              bgcolor: "#0B63CE",
              fontSize: { xs: "1.6rem", sm: "2.4rem" },
              fontWeight: 700,
              border: "3px solid #FFFFFF",
              boxShadow: "0 0 0 1px #CBD5E1",
            }}
          >
            {getInitials(user.username)}
          </Avatar>
        </Box>

        {/* Details Column */}
        <Stack spacing={1.75} sx={{ minWidth: 0 }}>
          {/* Row 1: Username + Action Buttons */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={{ xs: 1.25, sm: 1.5 }}
            alignItems={{ xs: "flex-start", sm: "center" }}
            flexWrap="wrap"
            useFlexGap
          >
            <Typography variant="h6" noWrap sx={{ fontWeight: 700, color: "#0F172A", mr: 0.5 }}>
              @{user.username}
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Button variant="outlined" size="small" onClick={openEditProfile}>
                Edit profile
              </Button>
              <Button
                variant="contained"
                size="small"
                startIcon={<AddBoxOutlinedIcon fontSize="small" />}
                onClick={() => setCreatePostOpen(true)}
              >
                New post
              </Button>
            </Stack>
          </Stack>

          {/* Row 2: Real DB Stats (Desktop/Tablet) */}
          <Stack
            direction="row"
            spacing={3.5}
            sx={{ display: { xs: "none", sm: "flex" } }}
          >
            <Typography variant="body2" color="text.secondary">
              <Box component="span" sx={{ fontWeight: 700, color: "#0F172A" }}>
                {myPosts.length}
              </Box>{" "}
              {myPosts.length === 1 ? "post" : "posts"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              <Box component="span" sx={{ fontWeight: 700, color: "#0F172A" }}>
                {totalLikesReceived}
              </Box>{" "}
              {totalLikesReceived === 1 ? "like" : "likes"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              <Box component="span" sx={{ fontWeight: 700, color: "#0F172A" }}>
                {totalCommentsReceived}
              </Box>{" "}
              {totalCommentsReceived === 1 ? "comment" : "comments"}
            </Typography>
          </Stack>

          {/* Row 3: Bio & Email (Desktop/Tablet) */}
          <Box sx={{ display: { xs: "none", sm: "block" } }}>
            <Typography variant="body2" sx={{ fontWeight: 600, color: "#0F172A" }}>
              {user.email}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 0.35, whiteSpace: "pre-wrap", maxWidth: 460 }}
            >
              {user.bio ? user.bio : "No bio added yet."}
            </Typography>
          </Box>
        </Stack>

        {/* Mobile-only Bio + Real Stats Bar */}
        <Box sx={{ gridColumn: "1 / -1", display: { xs: "block", sm: "none" } }}>
          <Typography variant="body2" sx={{ fontWeight: 600, color: "#0F172A" }}>
            {user.email}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35, whiteSpace: "pre-wrap" }}>
            {user.bio ? user.bio : "No bio added yet."}
          </Typography>

          <Divider sx={{ my: 1.75 }} />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              textAlign: "center",
            }}
          >
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                {myPosts.length}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {myPosts.length === 1 ? "post" : "posts"}
              </Typography>
            </Box>
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                {totalLikesReceived}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {totalLikesReceived === 1 ? "like" : "likes"}
              </Typography>
            </Box>
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                {totalCommentsReceived}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {totalCommentsReceived === 1 ? "comment" : "comments"}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Instagram-style Tab Bar */}
      <Box sx={{ borderTop: "1px solid #CBD5E1" }}>
        <Tabs
          value={activeTab}
          onChange={(_e, val) => setActiveTab(val)}
          centered
          TabIndicatorProps={{
            sx: { display: "none" },
          }}
          sx={{
            minHeight: 46,
            "& .MuiTab-root": {
              minHeight: 46,
              fontSize: "0.75rem",
              fontWeight: 600,
              letterSpacing: "0.06em",
              color: "#64748B",
              textTransform: "uppercase",
              px: { xs: 1.5, sm: 3 },
              borderTop: "2px solid transparent",
              mt: "-1px",
            },
            "& .Mui-selected": {
              color: "#0F172A",
              borderTop: "2px solid #0F172A",
            },
          }}
        >
          <Tab
            value="all"
            icon={<GridOnOutlinedIcon sx={{ fontSize: 16 }} />}
            iconPosition="start"
            label="Posts"
          />
          <Tab
            value="photos"
            icon={<PhotoOutlinedIcon sx={{ fontSize: 16 }} />}
            iconPosition="start"
            label="Photos"
          />
          <Tab
            value="text"
            icon={<NotesOutlinedIcon sx={{ fontSize: 16 }} />}
            iconPosition="start"
            label="Text"
          />
        </Tabs>
      </Box>

      {postsError && (
        <Alert severity="error" sx={{ mt: 2, borderRadius: "6px" }}>
          {postsError}
        </Alert>
      )}

      {/* 3-Column Responsive Post Grid */}
      <Box sx={{ mt: { xs: 1, sm: 2 } }}>
        {postsLoading ? (
          <Box sx={{ py: 6, textAlign: "center" }}>
            <CircularProgress size={26} />
          </Box>
        ) : visiblePosts.length === 0 ? (
          <Card sx={{ mt: 2 }}>
            <CardContent sx={{ py: 6, textAlign: "center" }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                No posts in this view
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Publish a text update, photo, or both to populate your profile grid.
              </Typography>
              <Button
                variant="contained"
                size="small"
                startIcon={<AddBoxOutlinedIcon fontSize="small" />}
                onClick={() => setCreatePostOpen(true)}
              >
                Create first post
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: { xs: "4px", sm: "12px", md: "16px" },
            }}
          >
            {visiblePosts.map((post) => (
              <Box
                key={post.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setSelectedPostId(post.id);
                  setLikesOpen(false);
                  setDetailError("");
                  setCommentText("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedPostId(post.id);
                    setLikesOpen(false);
                    setDetailError("");
                    setCommentText("");
                  }
                }}
                sx={{
                  position: "relative",
                  aspectRatio: "1 / 1",
                  borderRadius: { xs: "4px", sm: "6px" },
                  overflow: "hidden",
                  border: "1px solid #E2E8F0",
                  backgroundColor: post.image ? "#F1F5F9" : "#FFFFFF",
                  cursor: "pointer",
                  "&:hover .grid-overlay, &:focus-visible .grid-overlay": {
                    opacity: 1,
                  },
                }}
              >
                {post.image ? (
                  <Box
                    component="img"
                    src={post.image}
                    alt={post.text ? post.text.slice(0, 80) : `Post by ${post.username}`}
                    loading="lazy"
                    sx={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <Box
                    sx={{
                      height: "100%",
                      p: { xs: 1, sm: 2 },
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        color: "#0F172A",
                        fontSize: { xs: "0.68rem", sm: "0.82rem" },
                        lineHeight: 1.4,
                        display: "-webkit-box",
                        WebkitLineClamp: { xs: 4, sm: 6 },
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {post.text}
                    </Typography>
                    <Stack
                      direction="row"
                      spacing={1}
                      alignItems="center"
                      sx={{ color: "#64748B", display: { xs: "none", sm: "flex" } }}
                    >
                      <Stack direction="row" spacing={0.4} alignItems="center">
                        <FavoriteBorderIcon sx={{ fontSize: 13 }} />
                        <Typography variant="caption" sx={{ fontWeight: 600 }}>
                          {post.likesCount}
                        </Typography>
                      </Stack>
                      <Stack direction="row" spacing={0.4} alignItems="center">
                        <ChatBubbleOutlineIcon sx={{ fontSize: 13 }} />
                        <Typography variant="caption" sx={{ fontWeight: 600 }}>
                          {post.commentsCount}
                        </Typography>
                      </Stack>
                    </Stack>
                  </Box>
                )}

                {/* Hover stats overlay (desktop / keyboard focus) */}
                <Box
                  className="grid-overlay"
                  sx={{
                    position: "absolute",
                    inset: 0,
                    backgroundColor: "rgba(15, 23, 42, 0.56)",
                    color: "#FFFFFF",
                    opacity: 0,
                    transition: "opacity 140ms ease",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: { xs: 1.5, sm: 2.5 },
                  }}
                >
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <FavoriteIcon sx={{ fontSize: { xs: 16, sm: 20 } }} />
                    <Typography variant="body2" sx={{ fontWeight: 700, color: "#FFFFFF" }}>
                      {post.likesCount}
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <ChatBubbleOutlineIcon sx={{ fontSize: { xs: 16, sm: 20 } }} />
                    <Typography variant="body2" sx={{ fontWeight: 700, color: "#FFFFFF" }}>
                      {post.commentsCount}
                    </Typography>
                  </Stack>
                </Box>
              </Box>
            ))}
          </Box>
        )}
      </Box>

      {/* Edit Profile Modal */}
      <Dialog open={editProfileOpen} onClose={() => setEditProfileOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>Edit profile</DialogTitle>
        <Box component="form" onSubmit={handleProfileSave}>
          <DialogContent sx={{ pt: 1 }}>
            <Stack spacing={1.75}>
              <TextField
                fullWidth
                size="small"
                label="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                helperText="3 to 24 characters: letters, numbers, or underscores."
              />
              <TextField
                fullWidth
                size="small"
                multiline
                minRows={2}
                maxRows={4}
                label="Bio"
                placeholder="Write a short note about yourself"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                inputProps={{ maxLength: 240 }}
                helperText={`${bio.length}/240`}
              />

              <Divider />
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                Change password (optional)
              </Typography>

              <TextField
                fullWidth
                size="small"
                type="password"
                label="Current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
              />
              <TextField
                fullWidth
                size="small"
                type="password"
                label="New password"
                placeholder="Minimum 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
              />

              {profileError && (
                <Alert severity="error" sx={{ borderRadius: "6px" }}>
                  {profileError}
                </Alert>
              )}
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button type="button" variant="outlined" size="small" onClick={() => setEditProfileOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" size="small" disabled={profileSaving}>
              {profileSaving ? "Saving..." : "Save profile"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Create Post Modal */}
      <Dialog open={createPostOpen} onClose={() => setCreatePostOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle
          sx={{
            fontWeight: 700,
            pb: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          New post
          <IconButton size="small" aria-label="Close new post dialog" onClick={() => setCreatePostOpen(false)}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 0, pb: 2.5 }}>
          <CreatePostCard user={user} onPostCreated={handlePostCreated} embedded />
        </DialogContent>
      </Dialog>

      {/* Instagram-style Post Detail Modal (responsive split on tablet/desktop, stacked on mobile) */}
      <Dialog
        open={Boolean(selectedPost)}
        onClose={() => setSelectedPostId(null)}
        maxWidth="md"
        fullWidth
      >
        {selectedPost && (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: selectedPost.image
                ? { xs: "1fr", md: "minmax(0, 1.25fr) minmax(320px, 1fr)" }
                : "1fr",
              maxHeight: { xs: "90vh", md: "84vh" },
              overflow: "hidden",
            }}
          >
            {selectedPost.image && (
              <Box
                sx={{
                  backgroundColor: "#0F172A",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  maxHeight: { xs: "40vh", md: "84vh" },
                  overflow: "hidden",
                }}
              >
                <Box
                  component="img"
                  src={selectedPost.image}
                  alt={selectedPost.text ? selectedPost.text.slice(0, 80) : `Post by ${selectedPost.username}`}
                  sx={{ width: "100%", height: "100%", objectFit: "contain" }}
                />
              </Box>
            )}

            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                maxHeight: { xs: selectedPost.image ? "50vh" : "88vh", md: "84vh" },
                backgroundColor: "#FFFFFF",
              }}
            >
              {/* Header: author + Edit/Delete/Close icon buttons */}
              <Box
                sx={{
                  px: 2,
                  py: 1.25,
                  borderBottom: "1px solid #E2E8F0",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1,
                }}
              >
                <Stack spacing={0.15} sx={{ minWidth: 0 }}>
                  <Typography variant="subtitle2" noWrap sx={{ fontWeight: 700 }}>
                    @{selectedPost.username}
                  </Typography>
                  <Typography variant="caption" noWrap color="text.secondary">
                    {formatFullDate(selectedPost.createdAt)}
                  </Typography>
                </Stack>

                <Stack direction="row" spacing={0.25} alignItems="center">
                  <Tooltip title="Edit post">
                    <IconButton
                      size="small"
                      aria-label="Edit post"
                      onClick={() => handleOpenEditPost(selectedPost)}
                      sx={{ color: "#0B63CE" }}
                    >
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete post">
                    <IconButton
                      size="small"
                      aria-label="Delete post"
                      disabled={deletingId === selectedPost.id}
                      onClick={() => handleDeletePost(selectedPost.id)}
                      sx={{ color: "#B91C1C" }}
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <IconButton
                    size="small"
                    aria-label="Close post viewer"
                    onClick={() => setSelectedPostId(null)}
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Stack>
              </Box>

              {/* Scrollable post caption & comments */}
              <Box sx={{ flex: 1, overflowY: "auto", p: 2 }}>
                {selectedPost.text && (
                  <Typography
                    variant="body2"
                    sx={{ color: "#0F172A", whiteSpace: "pre-wrap", mb: 2 }}
                  >
                    {selectedPost.text}
                  </Typography>
                )}

                <Collapse in={likesOpen}>
                  <Box
                    sx={{
                      mb: 1.5,
                      p: 1.25,
                      borderRadius: "6px",
                      backgroundColor: "#F8FAFC",
                      border: "1px solid #E2E8F0",
                    }}
                  >
                    <Typography variant="caption" sx={{ fontWeight: 600, display: "block", mb: 0.5 }}>
                      Liked by ({selectedPost.likes.length})
                    </Typography>
                    {selectedPost.likes.length > 0 ? (
                      <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                        {selectedPost.likes.map((name) => (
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

                <Typography variant="caption" sx={{ fontWeight: 700, color: "#475569", display: "block", mb: 1 }}>
                  Comments ({selectedPost.commentsCount})
                </Typography>

                <Stack spacing={1}>
                  {selectedPost.comments.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      No comments yet.
                    </Typography>
                  ) : (
                    selectedPost.comments.map((c, idx) => (
                      <Box
                        key={c.id || `${c.username}-${idx}`}
                        sx={{
                          p: 1,
                          borderRadius: "6px",
                          backgroundColor: "#F8FAFC",
                          border: "1px solid #E2E8F0",
                        }}
                      >
                        <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.25 }}>
                          <Typography variant="caption" sx={{ fontWeight: 700 }}>
                            @{c.username}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatRelativeTime(c.createdAt)}
                          </Typography>
                        </Stack>
                        <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                          {c.text}
                        </Typography>
                      </Box>
                    ))
                  )}
                </Stack>
              </Box>

              {/* Icon Actions + Add Comment Footer */}
              <Box sx={{ borderTop: "1px solid #E2E8F0", px: 2, py: 1.25 }}>
                <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mb: 1 }}>
                  <Tooltip title={selectedPost.likes.includes(user.username) ? "Unlike" : "Like"}>
                    <IconButton
                      size="small"
                      aria-label="Toggle like"
                      onClick={() => handleToggleLike(selectedPost)}
                      sx={{
                        color: selectedPost.likes.includes(user.username) ? "#DC2626" : "#475569",
                      }}
                    >
                      {selectedPost.likes.includes(user.username) ? (
                        <FavoriteIcon fontSize="small" />
                      ) : (
                        <FavoriteBorderIcon fontSize="small" />
                      )}
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="View likes">
                    <Typography
                      variant="caption"
                      onClick={() => setLikesOpen((prev) => !prev)}
                      sx={{ fontWeight: 600, cursor: "pointer", mr: 1.5 }}
                    >
                      {selectedPost.likesCount} {selectedPost.likesCount === 1 ? "like" : "likes"}
                    </Typography>
                  </Tooltip>

                  <Tooltip title={copiedId === selectedPost.id ? "Link copied" : "Share post"}>
                    <IconButton
                      size="small"
                      aria-label="Share post"
                      onClick={() => handleShare(selectedPost)}
                      sx={{ color: copiedId === selectedPost.id ? "#15803D" : "#475569" }}
                    >
                      {copiedId === selectedPost.id ? (
                        <CheckIcon fontSize="small" />
                      ) : (
                        <SendOutlinedIcon fontSize="small" />
                      )}
                    </IconButton>
                  </Tooltip>
                </Stack>

                {detailError && (
                  <Alert severity="error" sx={{ mb: 1, borderRadius: "6px" }}>
                    {detailError}
                  </Alert>
                )}

                <Box component="form" onSubmit={handleAddComment}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Write a comment..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      inputProps={{ maxLength: 600 }}
                    />
                    <IconButton
                      type="submit"
                      color="primary"
                      aria-label="Submit comment"
                      disabled={commentSaving || !commentText.trim()}
                    >
                      <SendOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                </Box>
              </Box>
            </Box>
          </Box>
        )}
      </Dialog>

      {/* Edit Post Modal */}
      <Dialog open={Boolean(editingPost)} onClose={() => setEditingPost(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>Edit post</DialogTitle>
        <Box component="form" onSubmit={handleSaveEditPost}>
          <DialogContent sx={{ pt: 1 }}>
            <Stack spacing={1.75}>
              <TextField
                fullWidth
                multiline
                minRows={3}
                maxRows={8}
                label="Post text"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                inputProps={{ maxLength: 2000 }}
              />

              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <input
                  ref={editFileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  hidden
                  onChange={handleEditFileChange}
                />
                <Button
                  type="button"
                  variant="outlined"
                  size="small"
                  startIcon={<ImageOutlinedIcon fontSize="small" />}
                  onClick={() => editFileRef.current?.click()}
                >
                  Upload image
                </Button>
                <Button
                  type="button"
                  variant="outlined"
                  size="small"
                  startIcon={<LinkOutlinedIcon fontSize="small" />}
                  onClick={() => setShowEditUrl((prev) => !prev)}
                >
                  {showEditUrl ? "Hide URL" : "Image URL"}
                </Button>
              </Stack>

              {showEditUrl && (
                <TextField
                  fullWidth
                  size="small"
                  label="Image URL"
                  placeholder="https://example.com/photo.jpg"
                  value={editImage.startsWith("data:") ? "" : editImage}
                  onChange={(e) => setEditImage(e.target.value)}
                />
              )}

              {editImage && (
                <Box
                  sx={{
                    position: "relative",
                    border: "1px solid #E2E8F0",
                    borderRadius: "6px",
                    overflow: "hidden",
                    backgroundColor: "#F8FAFC",
                  }}
                >
                  <Box
                    component="img"
                    src={editImage}
                    alt="Edited post preview"
                    sx={{ width: "100%", maxHeight: 280, objectFit: "cover" }}
                  />
                  <IconButton
                    size="small"
                    aria-label="Remove image"
                    onClick={() => {
                      setEditImage("");
                      setShowEditUrl(false);
                    }}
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

              {editError && (
                <Alert severity="error" sx={{ borderRadius: "6px" }}>
                  {editError}
                </Alert>
              )}
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button type="button" variant="outlined" size="small" onClick={() => setEditingPost(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" size="small" disabled={editSaving}>
              {editSaving ? "Saving..." : "Save changes"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Container>
  );
}

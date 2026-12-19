import { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Stack,
  Typography,
} from "@mui/material";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/PostCard";
import AuthDialog from "../components/AuthDialog";

const INITIAL_LIMIT = 5;
const BATCH_LIMIT = 3;

function createSessionSeed() {
  return `${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
}

export default function FeedPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [authDialog, setAuthDialog] = useState({ open: false, message: "" });

  const cursorRef = useRef({
    seed: createSessionSeed(),
    skip: 0,
    cycle: 0,
    inFlight: false,
    lastTriggeredKey: "",
  });
  const triggerNodeRef = useRef(null);

  const loadBatch = useCallback(async ({ limit, isInitial = false }) => {
    if (cursorRef.current.inFlight) return;
    cursorRef.current.inFlight = true;

    if (isInitial) {
      setInitialLoading(true);
      setError("");
    } else {
      setLoadingMore(true);
    }

    try {
      const requestSkip = cursorRef.current.skip;
      const requestSeed = cursorRef.current.seed;
      const data = await apiRequest(
        `/api/posts?skip=${requestSkip}&limit=${limit}&seed=${encodeURIComponent(requestSeed)}`
      );
      const batch = Array.isArray(data.posts) ? data.posts : [];
      const pagination = data.pagination || {};

      if (isInitial) {
        cursorRef.current.cycle = 0;
        cursorRef.current.skip = pagination.hasMore ? pagination.nextSkip : 0;
        if (!pagination.hasMore) {
          cursorRef.current.cycle = 1;
          cursorRef.current.seed = createSessionSeed();
        }
        cursorRef.current.lastTriggeredKey = "";
        setItems(batch.map((post) => ({ feedKey: `${post.id}-0`, post })));
      } else if (batch.length > 0) {
        const currentCycle = cursorRef.current.cycle;
        setItems((prev) => [
          ...prev,
          ...batch.map((post, idx) => ({
            feedKey: `${post.id}-${currentCycle}-${requestSkip + idx}`,
            post,
          })),
        ]);

        if (pagination.hasMore) {
          cursorRef.current.skip = pagination.nextSkip;
        } else {
          cursorRef.current.skip = 0;
          cursorRef.current.cycle = currentCycle + 1;
          cursorRef.current.seed = createSessionSeed();
        }
      } else if (pagination.totalMatching > 0) {
        // Endless loop: reshuffle with a fresh seed when the database cursor wraps around.
        const nextCycle = cursorRef.current.cycle + 1;
        const nextSeed = createSessionSeed();
        cursorRef.current.skip = 0;
        cursorRef.current.cycle = nextCycle;
        cursorRef.current.seed = nextSeed;
        const wrapped = await apiRequest(
          `/api/posts?skip=0&limit=${limit}&seed=${encodeURIComponent(nextSeed)}`
        );
        const wrappedBatch = Array.isArray(wrapped.posts) ? wrapped.posts : [];
        const wrappedPag = wrapped.pagination || {};
        cursorRef.current.skip = wrappedPag.hasMore ? wrappedPag.nextSkip : 0;
        setItems((prev) => [
          ...prev,
          ...wrappedBatch.map((post, idx) => ({
            feedKey: `${post.id}-${nextCycle}-${idx}`,
            post,
          })),
        ]);
      }
    } catch (err) {
      setError(err.message || "Could not load posts. Check that the backend server is running.");
    } finally {
      cursorRef.current.inFlight = false;
      setInitialLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    cursorRef.current = {
      seed: createSessionSeed(),
      skip: 0,
      cycle: 0,
      inFlight: false,
      lastTriggeredKey: "",
    };
    loadBatch({ limit: INITIAL_LIMIT, isInitial: true });
  }, [loadBatch]);

  // Trigger loading 3 more posts when the user reaches the 3rd post from the bottom
  // (e.g., on 5 initial posts, index 2 = 3rd post; on 8 posts, index 5 = 6th post, and so on).
  const triggerIndex = items.length >= 3 ? items.length - 3 : items.length - 1;
  const triggerKey = items[triggerIndex]?.feedKey || "";

  useEffect(() => {
    const node = triggerNodeRef.current;
    if (!node || initialLoading || !triggerKey) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (
          entry &&
          entry.isIntersecting &&
          !cursorRef.current.inFlight &&
          cursorRef.current.lastTriggeredKey !== triggerKey
        ) {
          cursorRef.current.lastTriggeredKey = triggerKey;
          loadBatch({ limit: BATCH_LIMIT, isInitial: false });
        }
      },
      { rootMargin: "120px 0px", threshold: 0.1 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [triggerKey, initialLoading, loadBatch]);

  const handlePostUpdated = (updatedPost) => {
    setItems((prev) =>
      prev.map((entry) =>
        entry.post.id === updatedPost.id ? { ...entry, post: updatedPost } : entry
      )
    );
  };

  const openAuthPrompt = (message) => {
    setAuthDialog({ open: true, message });
  };

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 2, sm: 3 }, px: { xs: 1.5, sm: 2 } }}>
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2, borderRadius: "6px" }}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                cursorRef.current = {
                  seed: createSessionSeed(),
                  skip: 0,
                  cycle: 0,
                  inFlight: false,
                  lastTriggeredKey: "",
                };
                loadBatch({ limit: INITIAL_LIMIT, isInitial: true });
              }}
            >
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {initialLoading ? (
        <Box sx={{ py: 8, textAlign: "center" }}>
          <CircularProgress size={28} />
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
            Loading feed...
          </Typography>
        </Box>
      ) : items.length === 0 ? (
        <Box sx={{ py: 8, textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            No posts available yet.
          </Typography>
        </Box>
      ) : (
        <Stack spacing={2}>
          {items.map((entry, idx) => (
            <Box
              key={entry.feedKey}
              ref={idx === triggerIndex ? triggerNodeRef : null}
            >
              <PostCard
                post={entry.post}
                currentUser={user}
                onPostUpdated={handlePostUpdated}
                onRequireAuth={openAuthPrompt}
              />
            </Box>
          ))}

          <Box sx={{ py: 2, textAlign: "center", minHeight: 48 }}>
            {loadingMore && <CircularProgress size={22} />}
          </Box>
        </Stack>
      )}

      <AuthDialog
        open={authDialog.open}
        message={authDialog.message}
        onClose={() => setAuthDialog({ open: false, message: "" })}
      />
    </Container>
  );
}

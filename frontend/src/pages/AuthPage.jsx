import { useState } from "react";
import { Link as RouterLink, Navigate, useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Link,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useAuth } from "../context/AuthContext";

export default function AuthPage({ mode = "login" }) {
  const isSignup = mode === "signup";
  const { user, login, signup } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (isSignup) {
        await signup({ username: username.trim(), email: email.trim(), password });
      } else {
        await login({ email: email.trim(), password });
      }
      navigate("/");
    } catch (err) {
      setError(err.message || (isSignup ? "Could not create account." : "Could not log in."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="xs" sx={{ py: { xs: 4, sm: 7 } }}>
      <Card>
        <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.75 }}>
            {isSignup ? "Create an account" : "Log in"}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            {isSignup
              ? "Register with your email and password to publish posts, like, and comment."
              : "Sign in with your registered email and password to continue to the feed."}
          </Typography>

          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={2}>
              {isSignup && (
                <TextField
                  fullWidth
                  size="small"
                  label="Username"
                  placeholder="letters, numbers, underscores"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  helperText="Optional. If left blank, a username is generated from your email."
                  autoComplete="username"
                />
              )}

              <TextField
                fullWidth
                required
                size="small"
                type="email"
                label="Email address"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />

              <TextField
                fullWidth
                required
                size="small"
                type="password"
                label="Password"
                placeholder={isSignup ? "Minimum 6 characters" : "Enter your password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isSignup ? "new-password" : "current-password"}
              />

              {error && (
                <Alert severity="error" sx={{ borderRadius: "6px" }}>
                  {error}
                </Alert>
              )}

              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={submitting}
                sx={{ py: 1.1 }}
              >
                {submitting
                  ? isSignup
                    ? "Creating account..."
                    : "Signing in..."
                  : isSignup
                  ? "Create account"
                  : "Log in"}
              </Button>
            </Stack>
          </Box>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 2.5, textAlign: "center" }}>
            {isSignup ? (
              <>
                Already have an account?{" "}
                <Link component={RouterLink} to="/login" underline="hover" sx={{ fontWeight: 600 }}>
                  Log in
                </Link>
              </>
            ) : (
              <>
                New here?{" "}
                <Link component={RouterLink} to="/signup" underline="hover" sx={{ fontWeight: 600 }}>
                  Sign up
                </Link>
              </>
            )}
          </Typography>

          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 2, textAlign: "center" }}>
            By continuing, you agree to the{" "}
            <Link component={RouterLink} to="/legal" underline="hover">
              Privacy Policy &amp; Terms
            </Link>
            .
          </Typography>
        </CardContent>
      </Card>
    </Container>
  );
}

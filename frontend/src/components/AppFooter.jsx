import { Link as RouterLink } from "react-router-dom";
import { Box, Container, Divider, Grid, Link, Stack, Typography } from "@mui/material";

export default function AppFooter() {
  const year = new Date().getFullYear();

  return (
    <Box
      component="footer"
      sx={{
        mt: "auto",
        backgroundColor: "#FFFFFF",
        borderTop: "1px solid #E2E8F0",
        py: 4,
      }}
    >
      <Container maxWidth="md" disableGutters sx={{ px: { xs: 2, sm: 3 } }}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#0F172A", mb: 0.75 }}>
              TaskPlanet Social
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 360 }}>
              A straightforward community feed built with React, Material UI, Express, and MongoDB.
              Share text updates, images, likes, and comments with registered accounts.
            </Typography>
          </Grid>

          <Grid size={{ xs: 6, sm: 3 }}>
            <Typography variant="caption" sx={{ fontWeight: 700, color: "#0F172A", letterSpacing: "0.04em" }}>
              NAVIGATION
            </Typography>
            <Stack spacing={0.75} sx={{ mt: 1 }}>
              <Link component={RouterLink} to="/" variant="body2" color="text.secondary" underline="hover">
                Public Feed
              </Link>
              <Link component={RouterLink} to="/profile" variant="body2" color="text.secondary" underline="hover">
                Profile
              </Link>
              <Link component={RouterLink} to="/login" variant="body2" color="text.secondary" underline="hover">
                Log in
              </Link>
              <Link component={RouterLink} to="/signup" variant="body2" color="text.secondary" underline="hover">
                Create account
              </Link>
            </Stack>
          </Grid>

          <Grid size={{ xs: 6, sm: 3 }}>
            <Typography variant="caption" sx={{ fontWeight: 700, color: "#0F172A", letterSpacing: "0.04em" }}>
              LEGAL
            </Typography>
            <Stack spacing={0.75} sx={{ mt: 1 }}>
              <Link component={RouterLink} to="/legal" variant="body2" color="text.secondary" underline="hover">
                Privacy Policy &amp; Terms
              </Link>
            </Stack>
          </Grid>
        </Grid>

        <Divider sx={{ my: 2.5 }} />

        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          spacing={1}
        >
          <Typography variant="caption" color="text.secondary">
            {year} TaskPlanet Social. All rights reserved.
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Stored securely in MongoDB collections: Users and Posts.
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}

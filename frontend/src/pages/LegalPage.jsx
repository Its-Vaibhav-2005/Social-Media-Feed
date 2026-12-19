import { Link as RouterLink } from "react-router-dom";
import {
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

const PRIVACY_SECTIONS = [
  {
    title: "1. Information stored",
    body: "When you create an account, we store your username, email address, optional bio, and a salted bcrypt password hash in the Users collection in MongoDB. Plain-text passwords are never saved or returned by the API.",
  },
  {
    title: "2. Public feed data",
    body: "Posts you publish (text, image URL or uploaded image data, author username, creation timestamp), along with likes (saved as usernames) and comments (username, text, and timestamp), are stored in the Posts collection and displayed on the public feed.",
  },
  {
    title: "3. Authentication tokens",
    body: "After login or signup, a signed JSON Web Token (JWT) is issued and stored in your browser local storage under the key tp_social_token. This token is attached to authenticated API requests and removed when you log out.",
  },
  {
    title: "4. Third-party tracking",
    body: "This application does not run advertising networks, behavioral tracking scripts, or third-party analytics cookies.",
  },
  {
    title: "5. Content removal and control",
    body: "You can edit or delete posts you authored and update your profile directly from your profile page. To request account removal or report inaccurate data, contact the site administrator.",
  },
];

const TERMS_SECTIONS = [
  {
    title: "1. Accounts and credentials",
    body: "You are responsible for maintaining the confidentiality of your email and password and for activity submitted under your username. Usernames must be unique and use 3 to 24 letters, numbers, or underscores.",
  },
  {
    title: "2. Posting requirements",
    body: "A post must contain text, an image, or both. Uploaded images must be valid PNG, JPG, WebP, or GIF files under 5 MB. External image links must use http or https protocols.",
  },
  {
    title: "3. Public visibility",
    body: "Content published to the feed is visible to all visitors. Likes and comments record your username alongside the post inside the database.",
  },
  {
    title: "4. Acceptable conduct",
    body: "Do not submit unlawful, abusive, infringing, or malicious content, and do not attempt to bypass authentication checks or overload the API.",
  },
  {
    title: "5. Service availability and changes",
    body: "The service is provided as-is for community sharing and testing. Administrators may remove content that violates these terms and may update these policies as the application evolves.",
  },
];

export default function LegalPage() {
  return (
    <Container maxWidth="md" sx={{ py: { xs: 3, sm: 5 }, px: { xs: 2, sm: 3 } }}>
      <Button
        component={RouterLink}
        to="/"
        variant="outlined"
        size="small"
        startIcon={<ArrowBackIcon fontSize="small" />}
        sx={{ mb: 2.5 }}
      >
        Back to feed
      </Button>

      <Card>
        <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.75, fontSize: { xs: "1.6rem", sm: "2rem" } }}>
            Privacy Policy &amp; Terms
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Effective date: December 19, 2026
          </Typography>

          <Divider sx={{ mb: 3 }} />

          {/* Privacy Policy */}
          <Typography id="privacy" variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
            Privacy Policy
          </Typography>
          <Stack spacing={2.25}>
            {PRIVACY_SECTIONS.map((section) => (
              <div key={section.title}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                  {section.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                  {section.body}
                </Typography>
              </div>
            ))}
          </Stack>

          <Divider sx={{ my: 4 }} />

          {/* Terms and Conditions */}
          <Typography id="terms" variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
            Terms and Conditions
          </Typography>
          <Stack spacing={2.25}>
            {TERMS_SECTIONS.map((section) => (
              <div key={section.title}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                  {section.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                  {section.body}
                </Typography>
              </div>
            ))}
          </Stack>
        </CardContent>
      </Card>
    </Container>
  );
}

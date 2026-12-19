import { useState } from "react";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import LogoutIcon from "@mui/icons-material/Logout";
import DynamicFeedOutlinedIcon from "@mui/icons-material/DynamicFeedOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import LoginIcon from "@mui/icons-material/Login";
import PersonAddOutlinedIcon from "@mui/icons-material/PersonAddOutlined";
import { useAuth } from "../context/AuthContext";
import { getInitials } from "../utils/formatTime";

function BrandMark() {
  return (
    <Box
      component="svg"
      viewBox="0 0 32 32"
      width={28}
      height={28}
      aria-hidden="true"
      sx={{ flexShrink: 0 }}
    >
      <rect width="32" height="32" rx="6" fill="#0B63CE" />
      <rect x="7" y="8" width="18" height="3" rx="1" fill="#FFFFFF" />
      <rect x="14.5" y="11" width="3" height="13" rx="1" fill="#FFFFFF" />
      <rect x="7" y="17" width="4" height="7" rx="1" fill="#93C5FD" />
      <rect x="21" y="17" width="4" height="7" rx="1" fill="#93C5FD" />
    </Box>
  );
}

export default function AppHeader() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = () => {
    setDrawerOpen(false);
    logout();
    if (location.pathname !== "/") {
      navigate("/");
    }
  };

  const navItems = [
    { label: "Feed", to: "/", icon: <DynamicFeedOutlinedIcon fontSize="small" /> },
    { label: "Legal", to: "/legal", icon: <DescriptionOutlinedIcon fontSize="small" /> },
  ];

  const isLegalActive =
    location.pathname === "/legal" ||
    location.pathname === "/privacy" ||
    location.pathname === "/terms";

  return (
    <>
      <AppBar
        position="sticky"
        color="inherit"
        elevation={0}
        sx={{
          backgroundColor: "#FFFFFF",
          borderBottom: "1px solid #E2E8F0",
        }}
      >
        <Container maxWidth="md" disableGutters sx={{ px: { xs: 1.5, sm: 3 } }}>
          <Toolbar
            disableGutters
            sx={{
              minHeight: { xs: 56, sm: 60 },
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1.5,
            }}
          >
            <Stack direction="row" spacing={{ xs: 1, sm: 2.5 }} alignItems="center" sx={{ flexShrink: 0 }}>
              <IconButton
                size="small"
                aria-label="Open navigation menu"
                onClick={() => setDrawerOpen(true)}
                sx={{ display: { xs: "inline-flex", sm: "none" }, color: "#0F172A" }}
              >
                <MenuIcon />
              </IconButton>

              <Stack
                component={RouterLink}
                to="/"
                direction="row"
                spacing={1}
                alignItems="center"
                sx={{ color: "#0F172A", flexShrink: 0 }}
              >
                <BrandMark />
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 700,
                    letterSpacing: "-0.02em",
                    whiteSpace: "nowrap",
                    fontSize: { xs: "0.95rem", sm: "1rem" },
                  }}
                >
                  TaskPlanet Social
                </Typography>
              </Stack>

              <Stack direction="row" spacing={0.5} sx={{ display: { xs: "none", sm: "flex" } }}>
                <Button
                  component={RouterLink}
                  to="/"
                  size="small"
                  sx={{
                    px: 1.25,
                    color: location.pathname === "/" ? "#0B63CE" : "#475569",
                    backgroundColor: location.pathname === "/" ? "#EBF3FC" : "transparent",
                  }}
                >
                  Feed
                </Button>
                <Button
                  component={RouterLink}
                  to="/legal"
                  size="small"
                  sx={{
                    px: 1.25,
                    whiteSpace: "nowrap",
                    color: isLegalActive ? "#0B63CE" : "#475569",
                    backgroundColor: isLegalActive ? "#EBF3FC" : "transparent",
                  }}
                >
                  Privacy &amp; Terms
                </Button>
              </Stack>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
              {user ? (
                <>
                  <Tooltip title={`Profile (@${user.username})`}>
                    <IconButton
                      component={RouterLink}
                      to="/profile"
                      aria-label="Open profile"
                      sx={{
                        p: 0.4,
                        borderRadius: "6px",
                        border: "1px solid",
                        borderColor: location.pathname === "/profile" ? "#0B63CE" : "#E2E8F0",
                        backgroundColor: location.pathname === "/profile" ? "#EBF3FC" : "#F8FAFC",
                        "&:hover": { borderColor: "#94A3B8" },
                      }}
                    >
                      <Avatar
                        sx={{
                          width: 28,
                          height: 28,
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          bgcolor: "#0B63CE",
                        }}
                      >
                        {getInitials(user.username)}
                      </Avatar>
                    </IconButton>
                  </Tooltip>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<LogoutIcon fontSize="small" />}
                    onClick={handleLogout}
                    sx={{ display: { xs: "none", sm: "inline-flex" }, whiteSpace: "nowrap" }}
                  >
                    Log out
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    component={RouterLink}
                    to="/login"
                    variant="outlined"
                    size="small"
                    sx={{ px: { xs: 1.25, sm: 1.75 }, whiteSpace: "nowrap" }}
                  >
                    Log in
                  </Button>
                  <Button
                    component={RouterLink}
                    to="/signup"
                    variant="contained"
                    size="small"
                    sx={{
                      display: { xs: "none", sm: "inline-flex" },
                      px: { xs: 1.25, sm: 1.75 },
                      whiteSpace: "nowrap",
                    }}
                  >
                    Sign up
                  </Button>
                </>
              )}
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Navigation Drawer */}
      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: 270, maxWidth: "82vw" } }}
      >
        <Box sx={{ p: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <BrandMark />
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              TaskPlanet Social
            </Typography>
          </Stack>
          <IconButton size="small" aria-label="Close navigation menu" onClick={() => setDrawerOpen(false)}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
        <Divider />

        <List sx={{ py: 1 }}>
          {navItems.map((item) => {
            const active = item.to === "/legal" ? isLegalActive : location.pathname === item.to;
            return (
              <ListItemButton
                key={item.to}
                component={RouterLink}
                to={item.to}
                selected={active}
                onClick={() => setDrawerOpen(false)}
                sx={{
                  mx: 1,
                  borderRadius: "6px",
                  "&.Mui-selected": { backgroundColor: "#EBF3FC", color: "#0B63CE" },
                }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: active ? "#0B63CE" : "#475569" }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.to === "/legal" ? "Privacy & Terms" : item.label}
                  primaryTypographyProps={{ fontSize: "0.9rem", fontWeight: 500 }}
                />
              </ListItemButton>
            );
          })}
        </List>

        <Divider />

        <List sx={{ py: 1 }}>
          {user ? (
            <ListItemButton onClick={handleLogout} sx={{ mx: 1, borderRadius: "6px" }}>
              <ListItemIcon sx={{ minWidth: 36, color: "#B91C1C" }}>
                <LogoutIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary={`Log out (@${user.username})`}
                primaryTypographyProps={{ fontSize: "0.9rem", fontWeight: 500, color: "#B91C1C" }}
              />
            </ListItemButton>
          ) : (
            <>
              <ListItemButton
                component={RouterLink}
                to="/login"
                onClick={() => setDrawerOpen(false)}
                sx={{ mx: 1, borderRadius: "6px" }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: "#475569" }}>
                  <LoginIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary="Log in" primaryTypographyProps={{ fontSize: "0.9rem", fontWeight: 500 }} />
              </ListItemButton>
              <ListItemButton
                component={RouterLink}
                to="/signup"
                onClick={() => setDrawerOpen(false)}
                sx={{ mx: 1, borderRadius: "6px" }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: "#0B63CE" }}>
                  <PersonAddOutlinedIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText
                  primary="Create account"
                  primaryTypographyProps={{ fontSize: "0.9rem", fontWeight: 600, color: "#0B63CE" }}
                />
              </ListItemButton>
            </>
          )}
        </List>
      </Drawer>
    </>
  );
}

import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#0B63CE",
      dark: "#084C9E",
      light: "#EBF3FC",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#0F172A",
      contrastText: "#FFFFFF",
    },
    success: {
      main: "#15803D",
      light: "#ECFDF3",
      contrastText: "#FFFFFF",
    },
    error: {
      main: "#B91C1C",
      light: "#FEF2F2",
    },
    background: {
      default: "#F6F8FA",
      paper: "#FFFFFF",
    },
    text: {
      primary: "#0F172A",
      secondary: "#475569",
    },
    divider: "#E2E8F0",
  },
  shape: {
    borderRadius: 6,
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 700, letterSpacing: "-0.025em", color: "#0F172A" },
    h2: { fontWeight: 700, letterSpacing: "-0.02em", color: "#0F172A" },
    h3: { fontWeight: 600, letterSpacing: "-0.015em", color: "#0F172A" },
    h4: { fontWeight: 600, letterSpacing: "-0.015em", color: "#0F172A" },
    h5: { fontWeight: 600, letterSpacing: "-0.01em", color: "#0F172A" },
    h6: { fontWeight: 600, color: "#0F172A" },
    button: { textTransform: "none", fontWeight: 600, letterSpacing: 0 },
    body1: { fontSize: "0.95rem", lineHeight: 1.55 },
    body2: { fontSize: "0.875rem", lineHeight: 1.5 },
  },
  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 6,
          paddingInline: 16,
          paddingBlock: 8,
          fontSize: "0.875rem",
        },
        outlined: {
          borderColor: "#CBD5E1",
          color: "#0F172A",
          "&:hover": {
            borderColor: "#94A3B8",
            backgroundColor: "#F8FAFC",
          },
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
        outlined: {
          borderColor: "#E2E8F0",
          borderRadius: 8,
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
        variant: "outlined",
      },
      styleOverrides: {
        root: {
          borderColor: "#E2E8F0",
          borderRadius: 8,
          backgroundColor: "#FFFFFF",
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          backgroundColor: "#FFFFFF",
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "#CBD5E1",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#94A3B8",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#0B63CE",
            borderWidth: 1.5,
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          fontWeight: 500,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 8,
          border: "1px solid #E2E8F0",
        },
      },
    },
  },
});

export default theme;

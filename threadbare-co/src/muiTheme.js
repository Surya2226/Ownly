import { createTheme } from "@mui/material/styles";

export const muiTheme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#FF6B00", dark: "#CC5500", light: "#FF9142", contrastText: "#fff" },
    secondary: { main: "#0A0A0A", contrastText: "#fff" },
    error: { main: "#FF4D4D" },
    background: { default: "#FFFFFF", paper: "#FFFFFF" },
    text: { primary: "#0A0A0A", secondary: "#6E6B66" },
  },
  typography: {
    fontFamily: "'Space Grotesk', 'Inter', sans-serif",
    h1: { fontWeight: 700 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  shape: { borderRadius: 8 },
  components: {
    // Navbar — black background, white text
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: "#0A0A0A",
          color: "#FFFFFF",
          boxShadow: "0 2px 12px rgba(0,0,0,0.15)",
        },
      },
    },
    MuiToolbar: {
      styleOverrides: {
        root: { color: "#FFFFFF" },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 6, fontWeight: 600, fontSize: "0.875rem" },
        containedPrimary: {
          background: "linear-gradient(135deg, #FF6B00 0%, #FF9142 100%)",
          boxShadow: "0 4px 15px rgba(255,107,0,0.3)",
          "&:hover": {
            background: "linear-gradient(135deg, #CC5500 0%, #FF6B00 100%)",
            boxShadow: "0 6px 20px rgba(255,107,0,0.4)",
          },
        },
        containedSecondary: {
          backgroundColor: "#0A0A0A",
          color: "#FFFFFF",
          "&:hover": { backgroundColor: "#1A1A1A" },
        },
        outlinedPrimary: {
          borderColor: "#FF6B00",
          "&:hover": { borderColor: "#CC5500", backgroundColor: "rgba(255,107,0,0.04)" },
        },
      },
    },
    MuiTextField: {
      defaultProps: { variant: "outlined", size: "small" },
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            "&:hover fieldset": { borderColor: "#FF6B00" },
            "&.Mui-focused fieldset": { borderColor: "#FF6B00" },
          },
          "& label.Mui-focused": { color: "#FF6B00" },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, fontSize: "0.75rem" },
        colorPrimary: { backgroundColor: "#FFE9DA", color: "#CC5500" },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
          border: "1px solid #E5E5E5",
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          color: "#B3B3B3",
          "&.Mui-selected": { color: "#FF6B00" },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: { backgroundColor: "#FF6B00" },
      },
    },
    // Footer or other dark sections can use navBg / navText tokens directly
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: "#0A0A0A",
          color: "#FFFFFF",
        },
      },
    },
  },
});
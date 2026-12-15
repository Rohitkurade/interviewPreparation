import { createTheme } from "@mui/material/styles";

export type ThemeMode = "light" | "dark";

export const buildAppTheme = (mode: ThemeMode) => {
  const isDark = mode === "dark";

  return createTheme({
    palette: {
      mode,
      primary: {
        main: isDark ? "#818cf8" : "#4f46e5",
        dark: isDark ? "#6366f1" : "#4338ca",
        light: isDark ? "#a5b4fc" : "#818cf8",
        contrastText: "#ffffff",
      },
      secondary: {
        main: isDark ? "#2dd4bf" : "#0d9488",
        dark: isDark ? "#14b8a6" : "#0f766e",
        light: isDark ? "#5eead4" : "#2dd4bf",
        contrastText: isDark ? "#082f2c" : "#ffffff",
      },
      success: {
        main: isDark ? "#34d399" : "#059669",
      },
      warning: {
        main: isDark ? "#fbbf24" : "#d97706",
      },
      error: {
        main: isDark ? "#fb7185" : "#e11d48",
      },
      background: {
        default: isDark ? "#080c14" : "#f4f7fb",
        paper: isDark ? "#111827" : "#ffffff",
      },
      text: {
        primary: isDark ? "#f8fafc" : "#0f172a",
        secondary: isDark ? "#94a3b8" : "#475569",
      },
      divider: isDark ? "#1f2937" : "#e2e8f0",
    },
    shape: {
      borderRadius: 14,
    },
    typography: {
      fontFamily: "'Plus Jakarta Sans', 'DM Sans', 'Segoe UI', sans-serif",
      h1: { fontFamily: "'Space Grotesk', 'Segoe UI', sans-serif", fontWeight: 700 },
      h2: { fontFamily: "'Space Grotesk', 'Segoe UI', sans-serif", fontWeight: 700 },
      h3: { fontFamily: "'Space Grotesk', 'Segoe UI', sans-serif", fontWeight: 700 },
      h4: { fontFamily: "'Space Grotesk', 'Segoe UI', sans-serif", fontWeight: 700 },
      h5: { fontFamily: "'Space Grotesk', 'Segoe UI', sans-serif", fontWeight: 600 },
      h6: { fontFamily: "'Space Grotesk', 'Segoe UI', sans-serif", fontWeight: 600 },
      button: {
        fontWeight: 600,
        textTransform: "none",
      },
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            padding: "10px 20px",
            boxShadow: "none",
            transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
            "&:hover": {
              boxShadow: "none",
              transform: "translateY(-1px)",
            },
          },
          contained: {
            background: isDark
              ? "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)"
              : "linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)",
            boxShadow: isDark
              ? "0 8px 20px -6px rgba(99, 102, 241, 0.55)"
              : "0 8px 20px -6px rgba(79, 70, 229, 0.45)",
            "&:hover": {
              background: isDark
                ? "linear-gradient(135deg, #818cf8 0%, #6366f1 100%)"
                : "linear-gradient(135deg, #4338ca 0%, #3730a3 100%)",
              boxShadow: isDark
                ? "0 12px 24px -6px rgba(99, 102, 241, 0.65)"
                : "0 12px 24px -6px rgba(79, 70, 229, 0.55)",
            },
          },
          outlined: {
            borderColor: isDark ? "#334155" : "#cbd5e1",
            "&:hover": {
              borderColor: isDark ? "#818cf8" : "#4f46e5",
              backgroundColor: isDark
                ? "rgba(129, 140, 248, 0.08)"
                : "rgba(79, 70, 229, 0.06)",
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 20,
            backgroundImage: "none",
            border: `1px solid ${isDark ? "#1f2937" : "#e2e8f0"}`,
            boxShadow: isDark
              ? "0 8px 24px -4px rgba(0, 0, 0, 0.35)"
              : "0 4px 20px -2px rgba(15, 23, 42, 0.05)",
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            backgroundColor: isDark ? "#0d1320" : "#f8fafc",
            transition: "background-color 0.2s ease, box-shadow 0.2s ease",
            "&:hover": {
              backgroundColor: isDark ? "#11192a" : "#ffffff",
            },
            "&.Mui-focused": {
              backgroundColor: isDark ? "#11192a" : "#ffffff",
              boxShadow: isDark
                ? "0 0 0 3px rgba(129, 140, 248, 0.2)"
                : "0 0 0 3px rgba(79, 70, 229, 0.14)",
            },
          },
          notchedOutline: {
            borderColor: isDark ? "#263145" : "#dbe3ee",
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontWeight: 600,
            borderRadius: 999,
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: 14,
          },
        },
      },
    },
  });
};

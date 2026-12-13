import React, { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  TextField,
  Button,
  IconButton,
  InputAdornment,
  Typography,
  Box,
  Divider,
  Alert,
  Chip,
} from "@mui/material";

import {
  Visibility,
  VisibilityOff,
  Close,
  PersonAdd,
  Login,
} from "@mui/icons-material";

import { C } from "../theme.js";
import { signIn, signUp } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";

const EMPTY_FORM = {
  name: "",
  phone: "",
  email: "",
  password: "",
  referral: "",
};

export function LoginModal({
  open,
  onClose,
  onSuccess,
}) {
  // Get refreshProfile from AuthContext
  const { refreshProfile } = useAuth();

  const [mode, setMode] = useState("login");

  const [form, setForm] = useState(EMPTY_FORM);

  const [showPw, setShowPw] = useState(false);

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);

  // Update form field
  const set = (key) => (e) => {
    setForm((current) => ({
      ...current,
      [key]: e.target.value,
    }));
  };

  // Reset form
  const resetForm = () => {
    setForm(EMPTY_FORM);
    setShowPw(false);
    setError("");
  };

  // Close modal
  const handleClose = () => {
    resetForm();
    setMode("login");

    onClose?.();
  };

  // Login / Signup
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      // =====================================================
      // LOGIN
      // =====================================================
      if (mode === "login") {
        await signIn({
          email: form.email,
          password: form.password,
        });
      }

      // =====================================================
      // SIGN UP
      // =====================================================
      else {
        if (!form.name.trim()) {
          throw new Error("Please enter your name.");
        }

        if (!form.phone.trim()) {
          throw new Error("Please enter your phone number.");
        }

        await signUp({
          email: form.email,
          password: form.password,
          name: form.name,
          phone: form.phone,
          referralCode: form.referral,
        });
      }

      // =====================================================
      // IMPORTANT
      //
      // signIn/signUp saves the token in localStorage.
      // refreshProfile() updates AuthContext immediately.
      // This causes Navbar to re-render.
      // =====================================================

      const updatedProfile = await refreshProfile();

      if (!updatedProfile) {
        throw new Error(
          "Authentication succeeded, but the user profile could not be loaded."
        );
      }

      // Clear form
      resetForm();

      // Tell parent authentication succeeded
      onSuccess?.();

      // Close modal
      onClose?.();
    } catch (err) {
      console.error("Authentication error:", err);

      setError(
        err?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          border: `1.5px solid ${C.line}`,
          background:
            "linear-gradient(145deg, #ffffff 0%, #FFF5F8 100%)",
        },
      }}
    >
      <DialogTitle
        sx={{
          pb: 0,
          pt: 3,
          px: 3,
        }}
      >
        <Box
          display="flex"
          alignItems="center"
          justifyContent="space-between"
        >
          <Box>
            <Chip
              label={
                mode === "login"
                  ? "Welcome back"
                  : "Join Onwly"
              }
              size="small"
              sx={{
                mb: 1,
                backgroundColor: "#FFE4EC",
                color: C.oliveDeep,
                fontWeight: 700,
                fontSize: "0.7rem",
              }}
            />

            <Typography
              variant="h5"
              fontWeight={700}
              color={C.ink}
            >
              {mode === "login"
                ? "Sign in to continue"
                : "Create your account"}
            </Typography>
          </Box>

          <IconButton
            onClick={handleClose}
            size="small"
            sx={{
              alignSelf: "flex-start",
            }}
          >
            <Close fontSize="small" />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent
        sx={{
          px: 3,
          pt: 2,
          pb: 3,
        }}
      >
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            mt: 1,
          }}
        >
          {/* =================================================
              SIGN UP FIELDS
          ================================================= */}

          {mode === "signup" && (
            <>
              <TextField
                label="Full Name"
                value={form.name}
                onChange={set("name")}
                placeholder="Your full name"
                required
                fullWidth
                autoComplete="name"
              />

              <TextField
                label="Phone Number"
                type="tel"
                value={form.phone}
                onChange={set("phone")}
                placeholder="+91 98765 43210"
                required
                fullWidth
                autoComplete="tel"
              />
            </>
          )}

          {/* =================================================
              EMAIL
          ================================================= */}

          <TextField
            label="Email"
            type="email"
            value={form.email}
            onChange={set("email")}
            placeholder="you@example.com"
            required
            fullWidth
            autoComplete="email"
          />

          {/* =================================================
              PASSWORD
          ================================================= */}

          <TextField
            label="Password"
            type={showPw ? "text" : "password"}
            value={form.password}
            onChange={set("password")}
            placeholder="••••••••"
            required
            fullWidth
            autoComplete={
              mode === "login"
                ? "current-password"
                : "new-password"
            }
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() =>
                      setShowPw((s) => !s)
                    }
                    edge="end"
                    size="small"
                  >
                    {showPw ? (
                      <VisibilityOff fontSize="small" />
                    ) : (
                      <Visibility fontSize="small" />
                    )}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          {/* =================================================
              REFERRAL CODE
          ================================================= */}

          {mode === "signup" && (
            <TextField
              label="Referral Code (optional)"
              value={form.referral}
              onChange={set("referral")}
              placeholder="FRIEND10"
              fullWidth
              helperText="Enter a referral code to get a discount"
            />
          )}

          {/* =================================================
              ERROR
          ================================================= */}

          {error && (
            <Alert
              severity="error"
              sx={{
                borderRadius: 2,
              }}
            >
              {error}
            </Alert>
          )}

          {/* =================================================
              SUBMIT BUTTON
          ================================================= */}

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={loading}
            size="large"
            startIcon={
              mode === "login" ? (
                <Login />
              ) : (
                <PersonAdd />
              )
            }
            sx={{
              mt: 0.5,
              py: 1.4,
            }}
          >
            {loading
              ? "Please wait…"
              : mode === "login"
              ? "Sign in"
              : "Create account"}
          </Button>

          {/* =================================================
              DIVIDER
          ================================================= */}

          <Divider sx={{ my: 0.5 }}>
            <Typography
              variant="caption"
              color="text.secondary"
            >
              {mode === "login"
                ? "New to Onwly?"
                : "Already have an account?"}
            </Typography>
          </Divider>

          {/* =================================================
              SWITCH LOGIN / SIGNUP
          ================================================= */}

          <Button
            variant="outlined"
            fullWidth
            onClick={() => {
              resetForm();

              setMode(
                mode === "login"
                  ? "signup"
                  : "login"
              );
            }}
          >
            {mode === "login"
              ? "Create an account"
              : "Sign in instead"}
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}

export default LoginModal;
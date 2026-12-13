import React from "react";
import {
  Box,
  Grid,
  Typography,
  Button,
  Divider,
  Stack,
  Chip,
} from "@mui/material";
import {
  WhatsApp,
  Email,
  Phone,
  LocationOn,
} from "@mui/icons-material";
import { ShirtIcon } from "lucide-react";
import { C } from "../theme.js";

export function Footer({ setPage }) {
  const go = (p) => {
    setPage(p);
    window.scrollTo(0, 0);
  };

  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: C.ink,
        color: C.paper,
        mt: 8,
      }}
    >
      <Box
        sx={{
          maxWidth: 1280,
          mx: "auto",
          px: { xs: 3, sm: 5 },
          py: 8,
        }}
      >
        <Grid container spacing={6}>
          {/* =====================================================
              BRAND
          ===================================================== */}

          <Grid xs={12} md={4}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                mb: 2,
              }}
            >
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 1.5,
                  backgroundColor: C.olive,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ShirtIcon
                  size={20}
                  color="white"
                />
              </Box>

              <Typography
                variant="h5"
                fontWeight={900}
                letterSpacing={1}
                sx={{
                  fontFamily:
                    "Space Grotesk, sans-serif",
                }}
              >
                ONWLY
              </Typography>
            </Box>

            <Typography
              variant="body2"
              sx={{
                color:
                  "rgba(255,255,255,0.55)",
                maxWidth: 300,
                lineHeight: 1.8,
                mb: 3,
              }}
            >
              Printed to order, shipped from
              our own floor. No minimums on
              custom designs. Every shirt made
              with care.
            </Typography>

            <Stack spacing={1.5}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                }}
              >
                <Email
                  sx={{
                    fontSize: 16,
                    color: C.oliveLight,
                  }}
                />

                <Typography
                  variant="body2"
                  sx={{
                    color:
                      "rgba(255,255,255,0.65)",
                  }}
                >
                  support@onwly.com
                </Typography>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                }}
              >
                <Phone
                  sx={{
                    fontSize: 16,
                    color: C.oliveLight,
                  }}
                />

                <Typography
                  variant="body2"
                  sx={{
                    color:
                      "rgba(255,255,255,0.65)",
                  }}
                >
                  +91 98765 43210
                </Typography>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                }}
              >
                <LocationOn
                  sx={{
                    fontSize: 16,
                    color: C.oliveLight,
                  }}
                />

                <Typography
                  variant="body2"
                  sx={{
                    color:
                      "rgba(255,255,255,0.65)",
                  }}
                >
                  Bengaluru, Karnataka, India
                </Typography>
              </Box>
            </Stack>
          </Grid>

          {/* =====================================================
              SHOP
          ===================================================== */}

          <Grid xs={6} md={2}>
            <Typography
              variant="overline"
              sx={{
                color: C.oliveLight,
                fontWeight: 700,
                display: "block",
                mb: 2,
              }}
            >
              Shop
            </Typography>

            <Stack spacing={1.2}>
              {[
                ["mens", "Men's"],
                ["womens", "Women's"],
                ["accessories", "Accessories"],
                ["couples", "Couples"],
                ["customize", "Customize"],
              ].map(([p, l]) => (
                <Button
                  key={p}
                  onClick={() => go(p)}
                  sx={{
                    color:
                      "rgba(255,255,255,0.65)",
                    p: 0,
                    justifyContent:
                      "flex-start",
                    fontSize: "0.875rem",
                    "&:hover": {
                      color: "white",
                      backgroundColor:
                        "transparent",
                    },
                  }}
                >
                  {l}
                </Button>
              ))}
            </Stack>
          </Grid>

          {/* =====================================================
              COMPANY
          ===================================================== */}

          <Grid xs={6} md={2}>
            <Typography
              variant="overline"
              sx={{
                color: C.oliveLight,
                fontWeight: 700,
                display: "block",
                mb: 2,
              }}
            >
              Company
            </Typography>

            <Stack spacing={1.2}>
              {[
                ["about", "About Us"],
                ["dashboard", "My Account"],
                ["track", "Track Order"],
                ["wishlist", "Wishlist"],
              ].map(([p, l]) => (
                <Button
                  key={p}
                  onClick={() => go(p)}
                  sx={{
                    color:
                      "rgba(255,255,255,0.65)",
                    p: 0,
                    justifyContent:
                      "flex-start",
                    fontSize: "0.875rem",
                    "&:hover": {
                      color: "white",
                      backgroundColor:
                        "transparent",
                    },
                  }}
                >
                  {l}
                </Button>
              ))}
            </Stack>
          </Grid>

          {/* =====================================================
              SUPPORT
          ===================================================== */}

          <Grid xs={12} md={4}>
            <Typography
              variant="overline"
              sx={{
                color: C.oliveLight,
                fontWeight: 700,
                display: "block",
                mb: 2,
              }}
            >
              Support & Chat
            </Typography>

            <Typography
              variant="body2"
              sx={{
                color:
                  "rgba(255,255,255,0.55)",
                mb: 2.5,
                lineHeight: 1.7,
              }}
            >
              Mon – Sat · 10 AM to 7 PM IST.
              We typically reply within 2 hours
              on WhatsApp.
            </Typography>

            <a
              href="https://wa.me/919876543210?text=Hi!%20I%20need%20help%20with%20my%20Onwly%20order"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                textDecoration: "none",
              }}
            >
              <Button
                variant="contained"
                startIcon={<WhatsApp />}
                sx={{
                  backgroundColor: "#25D366",
                  "&:hover": {
                    backgroundColor: "#1da851",
                  },
                  color: "white",
                  fontWeight: 700,
                  px: 3,
                  py: 1.2,
                }}
              >
                Chat on WhatsApp
              </Button>
            </a>

            <Box sx={{ mt: 3 }}>
              <Typography
                variant="overline"
                sx={{
                  color: C.oliveLight,
                  display: "block",
                  mb: 1.5,
                }}
              >
                We accept
              </Typography>

              <Box
                sx={{
                  display: "flex",
                  gap: 1,
                  flexWrap: "wrap",
                }}
              >
                {[
                  "UPI",
                  "Cards",
                  "Net Banking",
                  "Wallets",
                  "EMI",
                ].map((m) => (
                  <Chip
                    key={m}
                    label={m}
                    size="small"
                    sx={{
                      backgroundColor:
                        "rgba(255,255,255,0.1)",
                      color:
                        "rgba(255,255,255,0.75)",
                      fontSize: "0.7rem",
                      fontWeight: 600,
                    }}
                  />
                ))}
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Box>

      <Divider
        sx={{
          borderColor:
            "rgba(255,255,255,0.08)",
        }}
      />

      <Box
        sx={{
          maxWidth: 1280,
          mx: "auto",
          px: 5,
          py: 2.5,
          display: "flex",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <Typography
          variant="caption"
          sx={{
            color:
              "rgba(255,255,255,0.35)",
          }}
        >
          © 2026 Onwly — Printed in small
          batches. Made with ❤️ in India.
        </Typography>

        <Box
          sx={{
            display: "flex",
            gap: 2,
          }}
        >
          {[
            "Privacy Policy",
            "Terms of Service",
            "Refund Policy",
          ].map((t) => (
            <Typography
              key={t}
              variant="caption"
              sx={{
                color:
                  "rgba(255,255,255,0.35)",
                cursor: "pointer",
                "&:hover": {
                  color:
                    "rgba(255,255,255,0.7)",
                },
              }}
            >
              {t}
            </Typography>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

export default Footer;
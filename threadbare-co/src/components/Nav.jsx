import React, {
  useRef,
  useState,
} from "react";

import {
  AppBar,
  Toolbar,
  Box,
  Button,
  IconButton,
  Badge,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Divider,
  Avatar,
  Typography,
  Tooltip,
  useScrollTrigger,
  Slide,
  Stack,
} from "@mui/material";

import {
  ShoppingCart,
  FavoriteBorder,
  Menu,
  Close,
  Person,
  LogoutOutlined,
  AdminPanelSettings,
  LocalShipping,
} from "@mui/icons-material";

import { C } from "../theme.js";

import { useAuth } from "../context/AuthContext.jsx";

import {
  uploadAvatar,
} from "../lib/api.js";

import { ShirtIcon } from "lucide-react";

const NAV_LINKS = [
  {
    id: "home",
    label: "Home",
  },
  {
    id: "mens",
    label: "Men's",
  },
  {
    id: "womens",
    label: "Women's",
  },
  {
    id: "accessories",
    label: "Accessories",
  },
  {
    id: "couples",
    label: "Couples",
  },
  {
    id: "customize",
    label: "Customize",
  },
  {
    id: "about",
    label: "About",
  },
];

function HideOnScroll({ children }) {
  const trigger = useScrollTrigger();

  return (
    <Slide
      appear={false}
      direction="down"
      in={!trigger}
    >
      {children}
    </Slide>
  );
}

export function Nav({
  page,
  setPage,
  cartCount,
  wishlistCount,
  onAccountClick,
  onLoginClick,
  onAdminClick,
}) {
  const [mobileOpen, setMobileOpen] =
    useState(false);

  const {
    user,
    profile,
    refreshProfile,
    logout,
  } = useAuth();

  const fileRef = useRef(null);

  const [uploading, setUploading] =
    useState(false);

  const go = (id) => {
    setPage(id);
    setMobileOpen(false);
    window.scrollTo(0, 0);
  };

  // =====================================================
  // SIGN OUT
  // =====================================================

const handleSignOut = () => {
  try {
    logout();

    setPage("home");
    setMobileOpen(false);
  } catch (error) {
    console.error("Sign out error:", error);
  }
};

  // =====================================================
  // AVATAR UPLOAD
  // =====================================================

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file || !profile) {
      return;
    }

    setUploading(true);

    try {
      await uploadAvatar(
        profile.id,
        file
      );

      await refreshProfile();
    } catch (err) {
      console.error(
        "Avatar upload error:",
        err
      );
    } finally {
      setUploading(false);
    }
  };

  // =====================================================
  // USER INITIAL
  // =====================================================

  const initial =
    profile?.name
      ?.charAt(0)
      .toUpperCase() ||
    user?.email
      ?.charAt(0)
      .toUpperCase() ||
    "?";

  return (
    <>
      {/* =================================================
          DESKTOP NAVBAR
      ================================================= */}

      <HideOnScroll>
        <AppBar
          elevation={0}
          position="sticky"
          sx={{
            backgroundColor:
              "rgba(255,255,255,0.95)",
            backdropFilter:
              "blur(12px)",
            borderBottom:
              `1.5px solid ${C.line}`,
            color: C.ink,
          }}
        >
          <Toolbar
            sx={{
              maxWidth: 1280,
              width: "100%",
              mx: "auto",
              px: {
                xs: 2,
                sm: 3,
              },
              gap: 2,
            }}
          >
            {/* =================================================
                LOGO
            ================================================= */}

            <Button
              onClick={() => go("home")}
              disableRipple
              sx={{
                p: 0,
                minWidth: 0,
                mr: 2,
                display: "flex",
                alignItems: "center",
                gap: 1,
                "&:hover": {
                  backgroundColor:
                    "transparent",
                },
              }}
            >
         

              <Typography
                variant="h6"
                fontWeight={900}
                letterSpacing={1}
                sx={{
                  color: C.ink,
                  fontFamily:
                    "Space Grotesk, sans-serif",
                }}
              >
                ONWLY
              </Typography>
            </Button>

            {/* =================================================
                DESKTOP NAVIGATION
            ================================================= */}

            <Box
              sx={{
                display: {
                  xs: "none",
                  lg: "flex",
                },
                gap: 0.5,
                flex: 1,
              }}
            >
              {NAV_LINKS.map((link) => (
                <Button
                  key={link.id}
                  onClick={() =>
                    go(link.id)
                  }
                  sx={{
                    color:
                      page === link.id
                        ? C.olive
                        : C.inkFade,

                    fontWeight:
                      page === link.id
                        ? 700
                        : 500,

                    fontSize:
                      "0.875rem",

                    px: 1.5,

                    position:
                      "relative",

                    "&::after":
                      page === link.id
                        ? {
                            content:
                              '""',
                            position:
                              "absolute",
                            bottom: 4,
                            left: "50%",
                            transform:
                              "translateX(-50%)",
                            width: "60%",
                            height: 2,
                            backgroundColor:
                              C.olive,
                            borderRadius: 1,
                          }
                        : {},
                  }}
                >
                  {link.label}
                </Button>
              ))}
            </Box>

            {/* =================================================
                RIGHT ACTIONS
            ================================================= */}

            <Box
              sx={{
                display: "flex",
                alignItems:
                  "center",
                gap: 1,
                ml: "auto",
              }}
            >
              {/* TRACK ORDER */}

              <Tooltip title="Track Order">
                <IconButton
                  size="small"
                  onClick={() =>
                    go("track")
                  }
                  sx={{
                    display: {
                      xs: "none",
                      sm: "flex",
                    },
                  }}
                >
                  <LocalShipping
                    sx={{
                      color:
                        C.inkFade,
                      fontSize: 22,
                    }}
                  />
                </IconButton>
              </Tooltip>

              {/* WISHLIST */}

              <Tooltip title="Wishlist">
                <IconButton
                  size="small"
                  onClick={() =>
                    go("wishlist")
                  }
                >
                  <Badge
                    badgeContent={
                      wishlistCount || 0
                    }
                    color="error"
                    invisible={
                      !wishlistCount
                    }
                  >
                    <FavoriteBorder
                      sx={{
                        color:
                          C.inkFade,
                        fontSize: 22,
                      }}
                    />
                  </Badge>
                </IconButton>
              </Tooltip>

              {/* CART */}

              <Tooltip title="Cart">
                <IconButton
                  size="small"
                  onClick={() =>
                    go("cart")
                  }
                >
                  <Badge
                    badgeContent={
                      cartCount || 0
                    }
                    color="primary"
                    invisible={
                      !cartCount
                    }
                  >
                    <ShoppingCart
                      sx={{
                        color: C.ink,
                        fontSize: 22,
                      }}
                    />
                  </Badge>
                </IconButton>
              </Tooltip>

              {/* =================================================
                  USER
              ================================================= */}

              {user ? (
                <Box
                  sx={{
                    display: {
                      xs: "none",
                      sm: "flex",
                    },
                    alignItems:
                      "center",
                    gap: 1,
                  }}
                >
                  {/* AVATAR */}

                  <Tooltip title="Upload photo">
                    <Box
                      sx={{
                        position:
                          "relative",
                        cursor:
                          "pointer",
                      }}
                      onClick={() =>
                        fileRef.current?.click()
                      }
                    >
                      <Avatar
                        src={
                          profile?.avatar_url
                        }
                        sx={{
                          width: 34,
                          height: 34,
                          backgroundColor:
                            C.olive,
                          fontSize: 14,
                          fontWeight: 700,
                          border:
                            `2px solid ${C.line}`,
                        }}
                      >
                        {!profile?.avatar_url &&
                          initial}
                      </Avatar>

                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={
                          handleAvatarUpload
                        }
                      />
                    </Box>
                  </Tooltip>

                  {/* ACCOUNT */}

                  <Button
                    size="small"
                    onClick={
                      onAccountClick
                    }
                    sx={{
                      color:
                        C.inkFade,
                      fontWeight: 600,
                      fontSize:
                        "0.8rem",
                    }}
                  >
                    {profile?.name?.split(
                      " "
                    )[0] ||
                      "Account"}
                  </Button>

                  {/* ADMIN */}

                  {profile?.role?.trim().toLowerCase() ===
                    "admin" && (
                    <Tooltip title="Admin Panel">
                      <IconButton
                        size="small"
                        onClick={
                          onAdminClick
                        }
                      >
                        <AdminPanelSettings
                          sx={{
                            color:
                              C.oliveDeep,
                          }}
                        />
                      </IconButton>
                    </Tooltip>
                  )}

                  {/* SIGN OUT */}

                  <Tooltip title="Sign out">
                    <IconButton
                      size="small"
                      onClick={
                        handleSignOut
                      }
                    >
                      <LogoutOutlined
                        sx={{
                          color:
                            C.inkFade,
                          fontSize: 18,
                        }}
                      />
                    </IconButton>
                  </Tooltip>
                </Box>
              ) : (
                <Button
                  onClick={
                    onLoginClick
                  }
                  variant="outlined"
                  size="small"
                  startIcon={
                    <Person
                      sx={{
                        fontSize: 16,
                      }}
                    />
                  }
                  sx={{
                    display: {
                      xs: "none",
                      sm: "flex",
                    },
                    borderColor:
                      C.olive,
                    color:
                      C.oliveDeep,
                    fontWeight: 600,
                  }}
                >
                  Sign in
                </Button>
              )}

              {/* MOBILE MENU */}

              <IconButton
                size="small"
                onClick={() =>
                  setMobileOpen(
                    true
                  )
                }
                sx={{
                  display: {
                    lg: "none",
                  },
                }}
              >
                <Menu />
              </IconButton>
            </Box>
          </Toolbar>
        </AppBar>
      </HideOnScroll>

      {/* =================================================
          MOBILE DRAWER
      ================================================= */}

      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={() =>
          setMobileOpen(false)
        }
        PaperProps={{
          sx: {
            width: 280,
            borderRadius:
              "12px 0 0 12px",
          },
        }}
      >
        {/* HEADER */}

        <Box
          sx={{
            p: 2,
            display: "flex",
            justifyContent:
              "space-between",
            alignItems:
              "center",
            borderBottom:
              `1px solid ${C.line}`,
          }}
        >
          <Typography
            variant="h6"
            fontWeight={800}
            sx={{
              fontFamily:
                "Space Grotesk, sans-serif",
            }}
          >
            ONWLY
          </Typography>

          <IconButton
            onClick={() =>
              setMobileOpen(false)
            }
            size="small"
          >
            <Close />
          </IconButton>
        </Box>

        {/* MOBILE LINKS */}

        <List
          sx={{
            px: 1,
            py: 2,
          }}
        >
          {NAV_LINKS.map((link) => (
            <ListItem
              key={link.id}
              disablePadding
            >
              <ListItemButton
                onClick={() =>
                  go(link.id)
                }
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  backgroundColor:
                    page === link.id
                      ? "#FFE4EC"
                      : "transparent",
                }}
              >
                <ListItemText
                  primary={
                    link.label
                  }
                  primaryTypographyProps={{
                    fontWeight:
                      page === link.id
                        ? 700
                        : 500,
                    color:
                      page === link.id
                        ? C.oliveDeep
                        : C.ink,
                  }}
                />
              </ListItemButton>
            </ListItem>
          ))}

          <ListItem disablePadding>
            <ListItemButton
              onClick={() =>
                go("track")
              }
              sx={{
                borderRadius: 2,
                mb: 0.5,
              }}
            >
              <ListItemText primary="Track Order" />
            </ListItemButton>
          </ListItem>
        </List>

        <Divider />

        {/* MOBILE USER */}

        <Box sx={{ p: 2 }}>
          {user ? (
            <Stack spacing={1.5}>
              <Box
                sx={{
                  display: "flex",
                  alignItems:
                    "center",
                  gap: 2,
                  p: 1.5,
                  backgroundColor:
                    "#FFF5F8",
                  borderRadius: 2,
                }}
              >
                <Avatar
                  src={
                    profile?.avatar_url
                  }
                  sx={{
                    width: 40,
                    height: 40,
                    backgroundColor:
                      C.olive,
                    fontWeight: 700,
                  }}
                >
                  {!profile?.avatar_url &&
                    initial}
                </Avatar>

                <Box>
                  <Typography
                    variant="body2"
                    fontWeight={700}
                  >
                    {profile?.name ||
                      "User"}
                  </Typography>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                    noWrap
                  >
                    {user.email}
                  </Typography>
                </Box>
              </Box>

              <Button
                fullWidth
                variant="outlined"
                onClick={() => {
                  onAccountClick();
                  setMobileOpen(
                    false
                  );
                }}
              >
                My Account
              </Button>

              {profile?.role?.trim().toLowerCase() ===
                "admin" && (
                <Button
                  fullWidth
                  variant="outlined"
                  color="secondary"
                  onClick={() => {
                    onAdminClick();
                    setMobileOpen(
                      false
                    );
                  }}
                >
                  Admin Panel
                </Button>
              )}

              <Button
                fullWidth
                variant="text"
                color="error"
                startIcon={
                  <LogoutOutlined />
                }
                onClick={
                  handleSignOut
                }
              >
                Sign out
              </Button>
            </Stack>
          ) : (
            <Button
              fullWidth
              variant="contained"
              startIcon={<Person />}
              onClick={() => {
                onLoginClick();
                setMobileOpen(
                  false
                );
              }}
            >
              Sign in / Register
            </Button>
          )}
        </Box>
      </Drawer>
    </>
  );
}

export default Nav;
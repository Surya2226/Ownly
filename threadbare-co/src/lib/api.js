const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:8000";

const TOKEN_KEY = "onwly_token";

/* =====================================================
   TOKEN FUNCTIONS
===================================================== */

export const getToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

export const setToken = (token) => {
  localStorage.setItem(TOKEN_KEY, token);
};

export const clearToken = () => {
  localStorage.removeItem(TOKEN_KEY);
};

/* =====================================================
   API REQUEST
===================================================== */

export const request = async (
  path,
  {
    method = "GET",
    body,
    auth = true,
  } = {}
) => {
  const headers = {};

  // Only add JSON content type when a JSON body exists.
  if (body !== undefined && body !== null) {
    headers["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = getToken();

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body:
      body !== undefined && body !== null
        ? JSON.stringify(body)
        : undefined,
  });

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      data?.detail ||
      data?.message ||
      `Request failed with status ${response.status}`;

    throw new Error(message);
  }

  return data;
};

/* =====================================================
   AUTH - GET CURRENT USER
===================================================== */

export const getMe = async () => {
  return request("/api/auth/me", {
    method: "GET",
    auth: true,
  });
};

/* =====================================================
   AUTH - SIGN UP
===================================================== */

export const signUp = async ({
  email,
  password,
  name,
  phone,
  referralCode,
}) => {
  const data = await request("/api/auth/signup", {
    method: "POST",
    auth: false,
    body: {
      email,
      password,
      name,
      phone,
      referral_code: referralCode || null,
    },
  });

  if (!data?.access_token) {
    throw new Error(
      "Account was created, but no access token was returned."
    );
  }

  setToken(data.access_token);

  return getMe();
};

/* =====================================================
   AUTH - SIGN IN
===================================================== */

export const signIn = async ({
  email,
  password,
}) => {
  const data = await request("/api/auth/login", {
    method: "POST",
    auth: false,
    body: {
      email,
      password,
    },
  });

  if (!data?.access_token) {
    throw new Error(
      "Login succeeded, but no access token was returned."
    );
  }

  setToken(data.access_token);

  return getMe();
};

/* =====================================================
   AUTH - SIGN OUT
===================================================== */

export const signOut = () => {
  clearToken();
};

/* =====================================================
   PROFILE - UPLOAD AVATAR
===================================================== */

export const uploadAvatar = async (userId, file) => {
  const token = getToken();

  if (!token) {
    throw new Error(
      "You must be logged in to upload an avatar."
    );
  }

  const formData = new FormData();

  formData.append("file", file);

  const response = await fetch(
    `${API_BASE}/api/users/${userId}/avatar`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    }
  );

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      data?.detail ||
      data?.message ||
      `Avatar upload failed with status ${response.status}`;

    throw new Error(message);
  }

  return data;
};

/* =====================================================
   ORDERS - CREATE ORDER
===================================================== */

export const createOrder = async (orderData) => {
  return request("/api/orders", {
    method: "POST",
    auth: true,
    body: orderData,
  });
};

/* =====================================================
   RAZORPAY - CREATE PAYMENT ORDER
===================================================== */

export const createRazorpayOrder = async (amount) => {
  return request("/api/payments/razorpay/order", {
    method: "POST",
    auth: true,
    body: {
      amount,
    },
  });
};

/* =====================================================
   RAZORPAY - VERIFY PAYMENT
===================================================== */

export const verifyRazorpayPayment = async ({
  order_id,
  payment_id,
  signature,
}) => {
  return request("/api/payments/razorpay/verify", {
    method: "POST",
    auth: true,
    body: {
      order_id,
      payment_id,
      signature,
    },
  });
};


/* =====================================================
   ORDERS - TRACK ORDER
===================================================== */

export const trackOrder = async (orderId) => {
  if (!orderId) {
    throw new Error("Order ID is required.");
  }

  return request(`/api/orders/${orderId}`, {
    method: "GET",
    auth: true,
  });
};

/* =====================================================
   ORDERS - GET USER ORDERS
===================================================== */

export const getUserOrders = async () => {
  return request("/api/orders/my", {
    method: "GET",
    auth: true,
  });
};

/* =====================================================
   REVIEWS - SUBMIT REVIEW
===================================================== */

export const submitReview = async (reviewData) => {
  return request("/api/reviews", {
    method: "POST",
    auth: true,
    body: reviewData,
  });
};

/* =====================================================
   PROFILE - UPDATE PROFILE
===================================================== */

export const updateProfile = async (profileData) => {
  return request("/api/auth/profile", {
    method: "PUT",
    auth: true,
    body: profileData,
  });
};

/* =====================================================
   ADMIN - GET ALL ORDERS
===================================================== */

export const getAllOrders = async () => {
  return request("/api/admin/orders", {
    method: "GET",
    auth: true,
  });
};

/* =====================================================
   PRODUCTS - GET PRODUCTS
===================================================== */

export const getProducts = async () => {
  return request("/api/products", {
    method: "GET",
    auth: false,
  });
};

/* =====================================================
   PRODUCTS - SET PRODUCT STOCK
===================================================== */

export const setProductStock = async (productId, stock) => {
  if (!productId) {
    throw new Error("Product ID is required.");
  }

  return request(`/api/products/${productId}/stock`, {
    method: "PUT",
    auth: true,
    body: {
      stock,
    },
  });
};

/* =====================================================
   PRODUCTS - CREATE / UPDATE PRODUCT
===================================================== */

export const upsertProduct = async (productData) => {
  return request("/api/products", {
    method: "POST",
    auth: true,
    body: productData,
  });
};

/* =====================================================
   ADMIN - UPDATE ORDER STATUS
===================================================== */

export const updateOrderStatus = async (orderId, status) => {
  if (!orderId) {
    throw new Error("Order ID is required.");
  }

  if (!status) {
    throw new Error("Order status is required.");
  }

  return request(`/api/admin/orders/${orderId}/status`, {
    method: "PUT",
    auth: true,
    body: {
      status,
    },
  });
};
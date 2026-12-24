export const AUTH_ENDPOINTS = {
  me: "/users/me/role",
  verifyEmail: "/auth/verify-email",
  resendCode: "/auth/resend-code",
  register: "/auth/register",
  login: "/auth/login",
} as const;

import { redirect } from "next/navigation";

export default function VerifyEmailPage({ params }) {
  const { uidb64, token } = params;
  // Hand off to the API proxy; it will redirect back to /auth/login?verified=1|0.
  redirect(`/api/users/verify-email/${uidb64}/${token}/`);
}

import { AuthView } from "@/components/auth-view";

export const metadata = { title: "Create your account" };

export default function Page() {
  return <AuthView mode="signup" />;
}

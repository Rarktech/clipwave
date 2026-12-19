import { Suspense } from "react";
import { AuthView } from "@/components/auth-view";

export const metadata = { title: "Create your account" };

export default function Page() {
  return (
    <Suspense>
      <AuthView mode="signup" />
    </Suspense>
  );
}

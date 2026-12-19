import { Suspense } from "react";
import { AuthView } from "@/components/auth-view";

export const metadata = { title: "Log in" };

export default function Page() {
  return (
    <Suspense>
      <AuthView mode="login" />
    </Suspense>
  );
}

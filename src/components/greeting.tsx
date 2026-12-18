"use client";

import { useEffect, useState } from "react";

/** Time-of-day greeting. Computed on the client so the server render stays static. */
export function Greeting({ name }: { name: string }) {
  const [part, setPart] = useState("Welcome back");
  useEffect(() => {
    const h = new Date().getHours();
    setPart(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
  }, []);
  return (
    <h2 className="text-[22px] font-semibold text-page-text tracking-display sm:text-[26px]">
      {part}, {name}
    </h2>
  );
}

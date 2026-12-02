"use client";

import { useEffect } from "react";

let logged = false;

export function ConsoleGreeting() {
  useEffect(() => {
    if (logged) return;
    logged = true;
    console.log("%cLalman", "font: 400 30px Georgia, serif; color: #b89b5e;");
    console.log(
      "%cLooking under the hood? Good. Try the Developer switch in the nav, or add ?mode=developer to the URL.",
      "font: 12px ui-monospace, monospace; color: #a39d92;",
    );
  }, []);

  return null;
}

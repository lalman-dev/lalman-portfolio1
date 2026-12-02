import { ImageResponse } from "next/og";
import { portfolio } from "@/data/portfolio";

export const alt = "Lalman, frontend-focused full-stack developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const { profile } = portfolio;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        background: "#0b0a09",
        color: "#ece6da",
        padding: 80,
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: 760,
          height: 630,
          display: "flex",
          background:
            "radial-gradient(circle at 80% 15%, rgba(184,155,94,0.30), rgba(11,10,9,0) 60%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 80,
          left: 80,
          width: 120,
          height: 2,
          background: "#b89b5e",
          display: "flex",
        }}
      />
      <div
        style={{
          display: "flex",
          fontSize: 22,
          letterSpacing: 6,
          textTransform: "uppercase",
          color: "#b89b5e",
        }}
      >
        {profile.location}
      </div>
      <div
        style={{ display: "flex", fontSize: 180, lineHeight: 1, marginTop: 20 }}
      >
        {profile.name}
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 34,
          color: "#a39d92",
          marginTop: 24,
        }}
      >
        {profile.title}
      </div>
    </div>,
    size,
  );
}

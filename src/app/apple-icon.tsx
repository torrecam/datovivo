import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Icono Apple: P blanca sobre el degradado de marca. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #14b8a6 0%, #8b5cf6 55%, #f59e0b 100%)",
          color: "#fff",
          fontSize: 110,
          fontWeight: 800,
          letterSpacing: -4,
        }}
      >
        P
      </div>
    ),
    { ...size },
  );
}

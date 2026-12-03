import { ImageResponse } from "next/og";

export const alt = "Powstats · tu municipio en datos oficiales";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Imagen social: wordmark con «Pow» destacado sobre fondo oscuro de la marca. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px 88px",
          background: "linear-gradient(145deg, #0b1120 0%, #111827 55%, #0f172a 100%)",
          color: "#f8fafc",
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <div
            style={{
              width: 112,
              height: 112,
              borderRadius: 28,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "linear-gradient(135deg, #14b8a6 0%, #8b5cf6 55%, #f59e0b 100%)",
              color: "#fff",
              fontSize: 72,
              fontWeight: 800,
              letterSpacing: -3,
            }}
          >
            P
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 96, fontWeight: 800, letterSpacing: -4, lineHeight: 1 }}>
              <span style={{ color: "#2dd4bf" }}>Pow</span>
              <span>stats</span>
            </div>
            <div style={{ marginTop: 16, fontSize: 32, color: "#94a3b8", fontWeight: 500, letterSpacing: -0.5 }}>
              tu municipio en datos oficiales
            </div>
          </div>
        </div>
        <div style={{ marginTop: 64, fontSize: 22, color: "#64748b" }}>
          Elaboración propia con datos extraídos del sitio web del INE · sin fines comerciales
        </div>
      </div>
    ),
    { ...size },
  );
}

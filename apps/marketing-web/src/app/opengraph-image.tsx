import { ImageResponse } from "next/og";

export const alt = "Bindora CMS - Plateforme de publication collaborative";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #020617 100%)",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, sans-serif",
          color: "white",
          padding: "60px",
        }}
      >
        {/* Badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            background: "rgba(99, 102, 241, 0.2)",
            border: "1px solid rgba(129, 140, 248, 0.3)",
            borderRadius: "9999px",
            padding: "8px 20px",
            marginBottom: "24px",
            fontSize: "18px",
            color: "#818cf8",
            fontWeight: 600,
          }}
        >
          CMS STUDIO MULTI-TENANT
        </div>

        {/* Titre */}
        <div
          style={{
            fontSize: "64px",
            fontWeight: 800,
            letterSpacing: "-0.03em",
            textAlign: "center",
            maxWidth: "950px",
            lineHeight: 1.15,
            marginBottom: "20px",
            color: "#ffffff",
          }}
        >
          Créez, validez et publiez vos contenus en toute confiance.
        </div>

        {/* Sous-titre */}
        <div
          style={{
            fontSize: "26px",
            color: "#94a3b8",
            textAlign: "center",
            maxWidth: "800px",
            lineHeight: 1.4,
          }}
        >
          La plateforme éditoriale collaborative pour écoles, ONG, médias et organisations.
        </div>

        {/* Footer brand */}
        <div
          style={{
            position: "absolute",
            bottom: "40px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            fontSize: "22px",
            fontWeight: 700,
            color: "#38bdf8",
          }}
        >
          <span>bindora.app</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}

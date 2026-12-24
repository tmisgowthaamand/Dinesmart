export default function BackendHomePage() {
  const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#FFF7ED",
        color: "#1F2937",
        fontFamily: "system-ui, sans-serif",
        padding: "24px",
      }}
    >
      <div
        style={{
          maxWidth: "480px",
          width: "100%",
          backgroundColor: "#FFFFFF",
          border: "1px solid #FED7AA",
          borderRadius: "16px",
          padding: "28px",
          boxShadow: "0 4px 16px rgba(0,0,0,0.05)",
        }}
      >
        <h1 style={{ margin: 0, fontSize: "22px", fontWeight: 700 }}>
          DineSmart <span style={{ color: "#F97316" }}>API Backend</span>
        </h1>
        <p style={{ marginTop: "8px", fontSize: "14px", color: "#4B5563", lineHeight: 1.5 }}>
          This server runs the DineSmart REST API on port <strong>3001</strong>.
        </p>
        <div style={{ marginTop: "18px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <a
            href="/api/health"
            style={{
              backgroundColor: "#F97316",
              color: "#FFFFFF",
              padding: "10px 16px",
              borderRadius: "10px",
              fontSize: "13px",
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            Check /api/health
          </a>
          <a
            href={frontendUrl}
            style={{
              border: "1px solid #D1D5DB",
              color: "#1F2937",
              padding: "10px 16px",
              borderRadius: "10px",
              fontSize: "13px",
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            Open Frontend (Port 3000)
          </a>
        </div>
      </div>
    </main>
  );
}

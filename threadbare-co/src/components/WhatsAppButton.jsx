import React, { useState } from "react";
import { C } from "../theme.js";

export function WhatsAppButton() {
  const [hovered, setHovered] = useState(false);
  const phone = "919876543210"; // Replace with actual WhatsApp number
  const msg = encodeURIComponent("Hi! I need help with my Onwly order 😊");
  const url = `https://wa.me/${phone}?text=${msg}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 150,
        display: "flex",
        alignItems: "center",
        gap: 10,
        backgroundColor: "#25D366",
        color: "#fff",
        borderRadius: 50,
        padding: hovered ? "12px 20px 12px 16px" : "12px",
        boxShadow: "0 4px 20px rgba(37,211,102,0.45)",
        transition: "all 0.25s cubic-bezier(0.34,1.56,0.64,1)",
        textDecoration: "none",
        overflow: "hidden",
        maxWidth: hovered ? 220 : 52,
        whiteSpace: "nowrap",
      }}
      aria-label="Chat on WhatsApp"
    >
      {/* WhatsApp SVG */}
      <svg width="26" height="26" viewBox="0 0 24 24" fill="white" style={{ flexShrink: 0 }}>
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
        <path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.558 4.12 1.529 5.845L.057 23.571a.75.75 0 00.93.895l5.934-1.56A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.726 9.726 0 01-4.95-1.35l-.355-.21-3.68.968.983-3.594-.23-.37A9.724 9.724 0 012.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z"/>
      </svg>
      {hovered && (
        <span style={{ fontFamily: "Inter, sans-serif", fontWeight: 600, fontSize: 13, letterSpacing: 0.2 }}>
          Chat with us
        </span>
      )}
    </a>
  );
}

export default WhatsAppButton;

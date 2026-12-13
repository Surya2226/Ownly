import React from "react";

export function TshirtSVG({ color = "#FFFFFF", view = "front", style = "crew", className = "" }) {
  const stroke = "#00000022";
  return (
    <svg viewBox="0 0 300 320" className={className} xmlns="http://www.w3.org/2000/svg">
      <path
        d="M95 18 L60 40 L10 95 L45 135 L75 108 L75 295 Q75 305 90 305 L210 305 Q225 305 225 295 L225 108 L255 135 L290 95 L240 40 L205 18 Q200 38 150 38 Q100 38 95 18 Z"
        fill={color}
        stroke={stroke}
        strokeWidth="2"
      />
      {view === "front" && style === "crew" && (
        <path d="M118 22 Q150 50 182 22" fill="none" stroke={stroke} strokeWidth="2" />
      )}
      {view === "front" && style === "vneck" && (
        <path d="M118 22 L150 62 L182 22" fill="none" stroke={stroke} strokeWidth="2" />
      )}
      {view === "back" && (
        <path d="M120 24 Q150 36 180 24" fill="none" stroke={stroke} strokeWidth="2" />
      )}
    </svg>
  );
}



 
export default TshirtSVG;

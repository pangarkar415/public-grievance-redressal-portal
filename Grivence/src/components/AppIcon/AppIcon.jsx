import React from "react";

const ICON_MAP = {
  Paintbrush: "🖌️",
  Trash2: "🗑️",
  Construction: "🚧",
  Lightbulb: "💡",
  TreePine: "🌲",
  Car: "🚗",
  Shield: "🛡️",
  Volume2: "🔊",
  Droplet: "💧",
  MoreHorizontal: "⋯",
  Check: "✓",
  AlertCircle: "⚠",
  CheckCircle: "✔",
  MapPin: "📍",
  User: "👤",
  Calendar: "📅",
  ImageOff: "🖼️",
};

const AppIcon = ({ name, size = 20, className = "" }) => {
  const symbol = ICON_MAP[name] || "•";
  return (
    <span
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size ? `${size}px` : "1rem",
        lineHeight: 1,
      }}
      aria-hidden
    >
      {symbol}
    </span>
  );
};

export default AppIcon;

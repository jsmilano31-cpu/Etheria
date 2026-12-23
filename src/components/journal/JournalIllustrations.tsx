"use client";

/**
 * Hand-drawn sepia-ink vector field plates & pressed-leaf botanical ornaments
 * crafted specifically for the Warm Aged-Parchment Explorer's Field Journal.
 */

export function PressedLeafCorner({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M8 70 C 16 48, 30 26, 66 10"
        stroke="#4f5f44"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.65"
      />
      <path
        d="M20 52 C 12 42, 16 32, 28 36 C 24 44, 24 48, 20 52 Z"
        fill="#6b7f58"
        fillOpacity="0.28"
        stroke="#4f5f44"
        strokeWidth="0.9"
      />
      <path
        d="M32 39 C 24 27, 30 18, 42 25 C 37 32, 36 35, 32 39 Z"
        fill="#6b7f58"
        fillOpacity="0.26"
        stroke="#4f5f44"
        strokeWidth="0.9"
      />
      <path
        d="M46 25 C 40 16, 48 9, 57 16 C 52 21, 50 23, 46 25 Z"
        fill="#6b7f58"
        fillOpacity="0.25"
        stroke="#4f5f44"
        strokeWidth="0.9"
      />
      <path
        d="M27 48 C 36 52, 46 47, 43 37 C 36 41, 32 43, 27 48 Z"
        fill="#8c7a4e"
        fillOpacity="0.24"
        stroke="#5a4932"
        strokeWidth="0.9"
      />
      <path
        d="M42 33 C 51 37, 60 31, 57 22 C 50 26, 46 29, 42 33 Z"
        fill="#8c7a4e"
        fillOpacity="0.22"
        stroke="#5a4932"
        strokeWidth="0.9"
      />
    </svg>
  );
}

export function WorldTreeInkSketch({ status }: { status: "Dormant" | "Stirring" | "Radiant" }) {
  const accent = status === "Radiant" ? "#1d7a62" : status === "Stirring" ? "#9a6f28" : "#6c5942";
  return (
    <svg
      viewBox="0 0 220 140"
      fill="none"
      aria-hidden="true"
      className="mx-auto h-32 w-full max-w-[220px]"
    >
      {/* Compass & astrolabe outer rings */}
      <circle
        cx="110"
        cy="68"
        r="56"
        stroke="#7d6445"
        strokeWidth="0.9"
        strokeDasharray="3 3"
        opacity="0.55"
      />
      <ellipse
        cx="110"
        cy="64"
        rx="64"
        ry="22"
        stroke={accent}
        strokeWidth="1.15"
        opacity="0.6"
        transform="rotate(-12 110 64)"
      />
      {/* Sculpted ink trunk & sweeping roots */}
      <path
        d="M84 114 C 95 104, 100 94, 102 74 C 103 60, 100 50, 94 42 M136 114 C 125 104, 120 94, 118 74 C 117 60, 120 50, 126 42 M97 118 C 104 106, 107 95, 109 78 M123 118 C 116 106, 113 95, 111 78"
        stroke="#3b2b1d"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      {/* Glowing heartwood conduit vein */}
      <path
        d="M110 108 C 106 94, 114 82, 109 64 C 107 54, 111 46, 110 36"
        stroke={accent}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Faceted ink canopy clusters */}
      <path
        d="M66 56 L78 36 L98 28 L112 20 L128 29 L146 37 L154 54 L138 62 L122 58 L110 62 L95 57 L78 63 Z"
        fill="#3e6b54"
        fillOpacity={status === "Dormant" ? "0.14" : "0.26"}
        stroke="#2f2419"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Floating island underside rock */}
      <path
        d="M62 115 L158 115 L136 130 L110 137 L84 130 Z"
        fill="#6b5842"
        fillOpacity="0.16"
        stroke="#4f3d2b"
        strokeWidth="1.1"
      />
      {/* Tiny fairy star beside canopy */}
      <path d="M150 38 L153 43 L158 45 L153 47 L150 52 L147 47 L142 45 L147 43 Z" fill={accent} />
    </svg>
  );
}

export function CreatureInkSketch({
  creatureId,
  discovered,
}: {
  creatureId: string;
  discovered: boolean;
}) {
  const stroke = discovered ? "#332417" : "#8f7d64";
  const wash = discovered ? "#3e7858" : "#9c8b72";

  if (creatureId === "creature.mossling") {
    return (
      <svg viewBox="0 0 120 96" fill="none" aria-hidden="true" className="h-20 w-24 shrink-0">
        <ellipse cx="60" cy="80" rx="28" ry="6" fill="#7c664a" fillOpacity="0.18" />
        <path
          d="M36 62 C 36 42, 46 32, 60 32 C 74 32, 84 42, 84 62 C 84 74, 74 79, 60 79 C 46 79, 36 74, 36 62 Z"
          fill={wash}
          fillOpacity={discovered ? "0.22" : "0.08"}
          stroke={stroke}
          strokeWidth="1.5"
        />
        <path
          d="M35 48 C 43 32, 52 24, 60 22 C 68 24, 77 32, 85 48 C 74 44, 46 44, 35 48 Z"
          fill="#558c5e"
          fillOpacity={discovered ? "0.28" : "0.08"}
          stroke={stroke}
          strokeWidth="1.4"
        />
        <path
          d="M60 22 C 62 12, 70 9, 73 16 C 69 20, 64 21, 60 22 Z"
          fill="#558c5e"
          fillOpacity="0.35"
          stroke={stroke}
          strokeWidth="1.2"
        />
        <circle cx="51" cy="56" r="3" fill={discovered ? "#b57c24" : "#8f7d64"} />
        <circle cx="69" cy="56" r="3" fill={discovered ? "#b57c24" : "#8f7d64"} />
      </svg>
    );
  }

  if (creatureId === "creature.lumen_moth") {
    return (
      <svg viewBox="0 0 120 96" fill="none" aria-hidden="true" className="h-20 w-24 shrink-0">
        <path
          d="M58 48 C 36 22, 16 26, 20 48 C 24 62, 42 62, 56 54 Z"
          fill="#35948a"
          fillOpacity={discovered ? "0.24" : "0.08"}
          stroke={stroke}
          strokeWidth="1.4"
        />
        <path
          d="M62 48 C 84 22, 104 26, 100 48 C 96 62, 78 62, 64 54 Z"
          fill="#35948a"
          fillOpacity={discovered ? "0.24" : "0.08"}
          stroke={stroke}
          strokeWidth="1.4"
        />
        <path
          d="M56 54 C 42 64, 34 74, 44 78 C 52 78, 56 68, 58 58"
          stroke={stroke}
          strokeWidth="1.2"
        />
        <path
          d="M64 54 C 78 64, 86 74, 76 78 C 68 78, 64 68, 62 58"
          stroke={stroke}
          strokeWidth="1.2"
        />
        <ellipse
          cx="60"
          cy="51"
          rx="4.5"
          ry="11"
          fill="#b58d3e"
          fillOpacity="0.4"
          stroke={stroke}
          strokeWidth="1.4"
        />
        <path
          d="M57 40 C 53 32, 48 29, 44 30 M63 40 C 67 32, 72 29, 76 30"
          stroke={stroke}
          strokeWidth="1.1"
        />
      </svg>
    );
  }

  // Root Guardian naturalist monolith field sketch
  return (
    <svg viewBox="0 0 120 96" fill="none" aria-hidden="true" className="h-20 w-24 shrink-0">
      <path
        d="M44 86 L47 64 M76 86 L73 64"
        stroke={stroke}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M40 36 L60 28 L80 36 L76 66 L44 66 Z"
        fill="#5b6d64"
        fillOpacity={discovered ? "0.25" : "0.08"}
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M36 40 L28 66 M84 40 L92 66"
        stroke={stroke}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle
        cx="60"
        cy="22"
        r="8"
        fill="#677a71"
        fillOpacity="0.24"
        stroke={stroke}
        strokeWidth="1.4"
      />
      <path d="M54 15 L46 6 M66 15 L74 6" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M60 44 L65 50 L60 56 L55 50 Z" fill={discovered ? "#289174" : "#8f7d64"} />
    </svg>
  );
}

export function VerdantSigilInkPlate({ collected }: { collected: boolean }) {
  const accent = collected ? "#1d8568" : "#8b785f";
  return (
    <svg viewBox="0 0 180 180" fill="none" aria-hidden="true" className="mx-auto h-40 w-40">
      <circle
        cx="90"
        cy="90"
        r="76"
        stroke="#7c6344"
        strokeWidth="1"
        strokeDasharray="3 4"
        opacity="0.6"
      />
      <circle cx="90" cy="90" r="62" stroke={accent} strokeWidth="1.4" opacity="0.8" />
      <polygon
        points="90,26 144,58 144,122 90,154 36,122 36,58"
        fill={collected ? "#2c9979" : "#8c7a62"}
        fillOpacity={collected ? "0.18" : "0.08"}
        stroke="#36281b"
        strokeWidth="1.6"
      />
      <polygon
        points="90,46 124,90 90,134 56,90"
        fill={collected ? "#47b896" : "#9c8a72"}
        fillOpacity={collected ? "0.32" : "0.1"}
        stroke={accent}
        strokeWidth="1.6"
      />
      <path
        d="M90 46 L90 134 M56 90 L124 90 M90 66 L74 52 M90 66 L106 52 M90 114 L74 128 M90 114 L106 128"
        stroke="#36281b"
        strokeWidth="1.2"
      />
      <circle cx="90" cy="90" r="8" fill={collected ? "#c99b42" : "#8b785f"} />
    </svg>
  );
}

export function SealedRealmEmblem({ regionId }: { regionId: string }) {
  if (regionId === "region.aether_peaks") {
    return (
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className="h-8 w-8 shrink-0">
        <path
          d="M8 22 L20 10 L32 22 L26 22 L20 32 L14 22 Z"
          stroke="#3b6f85"
          strokeWidth="1.4"
          fill="#5da6c4"
          fillOpacity="0.2"
        />
        <path
          d="M5 17 C 11 13, 29 13, 35 17"
          stroke="#6c563d"
          strokeWidth="1"
          strokeDasharray="2 2"
        />
      </svg>
    );
  }
  if (regionId === "region.solmara") {
    return (
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className="h-8 w-8 shrink-0">
        <circle
          cx="20"
          cy="14"
          r="6"
          stroke="#9e6d2b"
          strokeWidth="1.4"
          fill="#d9a85c"
          fillOpacity="0.25"
        />
        <path
          d="M5 28 Q 14 21, 22 27 T 35 25 L35 33 L5 33 Z"
          stroke="#7d5827"
          strokeWidth="1.3"
          fill="#c79752"
          fillOpacity="0.2"
        />
      </svg>
    );
  }
  if (regionId === "region.nymora") {
    return (
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className="h-8 w-8 shrink-0">
        <path d="M7 22 Q 13 17, 20 22 T 33 22" stroke="#2c7b88" strokeWidth="1.5" />
        <path d="M7 29 Q 13 24, 20 29 T 33 29" stroke="#2c7b88" strokeWidth="1.3" opacity="0.7" />
        <path d="M14 20 L14 11 L20 8 L26 11 L26 20" stroke="#3b4d49" strokeWidth="1.3" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className="h-8 w-8 shrink-0">
      <polygon
        points="20,6 27,18 20,34 13,18"
        stroke="#6e4a8c"
        strokeWidth="1.4"
        fill="#9c75bf"
        fillOpacity="0.22"
      />
      <path
        d="M9 12 L14 15 M31 12 L26 15 M11 28 L15 24 M29 28 L25 24"
        stroke="#6e4a8c"
        strokeWidth="1.2"
      />
    </svg>
  );
}

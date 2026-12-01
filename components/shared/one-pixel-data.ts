export type PixelTone = "deep" | "ocean" | "light" | "cloud" | "accent";

export type MascotExpression =
  | "idle"
  | "laughing"
  | "surprised"
  | "sleepy"
  | "focused"
  | "sad";

export type MascotPose =
  | "standing"
  | "waving"
  | "running"
  | "mid-dissolve"
  | "asleep-dissolving"
  | "pointing";

export interface PixelCell {
  x: number;
  y: number;
  tone: PixelTone;
  /** Role allows live eye-blink and edge-dissolve animations without rebuilding geometry. */
  role: "body" | "eye" | "mouth" | "accent" | "limb" | "trail" | "zzz";
  /** Normalized 4x4 Bayer threshold in [0.03125, 0.96875] used for dissolve ordering. */
  bayer: number;
  /** Deterministic scatter offset (in logical grid units) during Bayer dissolve. */
  scatterX: number;
  scatterY: number;
  /** True for outer perimeter cells that drift during idle asleep-dissolving. */
  perimeter: boolean;
}

/**
 * Exact 4x4 ordered Bayer matrix used across components/shared/logo.tsx,
 * components/landing/hero-fluid-dither.tsx, and components/landing/footer-earth.tsx.
 */
export const BAYER_4X4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
] as const;

export const MASCOT_CSS_FILLS: Record<PixelTone, string> = {
  deep: "rgb(var(--footer-earth-deep))",
  ocean: "rgb(var(--footer-earth-ocean))",
  light: "rgb(var(--footer-earth-light))",
  cloud: "rgb(var(--footer-earth-cloud))",
  accent: "rgb(var(--hero-wave-stop-5))",
};

export const MASCOT_HEX_FILLS: Record<PixelTone, string> = {
  deep: "#133667",
  ocean: "#2370be",
  light: "#a9dcf9",
  cloud: "#f6fbff",
  accent: "#d87652",
};

export function bayerThreshold(x: number, y: number): number {
  const ix = ((Math.floor(x) % 4) + 4) % 4;
  const iy = ((Math.floor(y) % 4) + 4) % 4;
  return (BAYER_4X4[iy * 4 + ix] + 0.5) / 16;
}

function scatterVector(x: number, y: number, bayer: number): [number, number] {
  const cx = 7.5;
  const cy = 8.5;
  const dx = x - cx;
  const dy = y - cy;
  const len = Math.hypot(dx, dy) || 1;
  const radial = 1.1 + (1 - bayer) * 1.9;
  const driftUp = -0.35 * (1 - bayer);
  return [
    Number(((dx / len) * radial).toFixed(2)),
    Number(((dy / len) * radial + driftUp).toFixed(2)),
  ];
}

function bodyShadeAt(
  x: number,
  y: number,
  x0: number,
  y0: number,
  width: number,
  height: number,
): PixelTone {
  const threshold = bayerThreshold(x, y);
  const lx = (x - x0) / Math.max(1, width - 1);
  const ly = (y - y0) / Math.max(1, height - 1);
  const light = 1 - (lx * 0.65 + ly * 0.35);

  const isTopBevel = y <= y0 + 1;
  const isLeftBevel = x <= x0 + 1;
  const isBottomOrRightRim = x === x0 + width - 1 || y === y0 + height - 1;

  // Keep the face zone strictly dark (deep/ocean) so cloud-white eyes & mouth stay crisp.
  const inFaceZone =
    x >= x0 + 2 && x <= x0 + width - 3 && y >= y0 + 2 && y <= y0 + height - 2;

  if (x === x0 && y === y0) return "light";
  if (isBottomOrRightRim) {
    return threshold > 0.72 ? "ocean" : "deep";
  }
  if ((isTopBevel || isLeftBevel) && !inFaceZone) {
    const score = light * 2.1 + threshold * 1.1;
    if (score > 2.25) return "light";
    if (score > 1.15) return "ocean";
    return "deep";
  }

  // Ordered Bayer texture across the body interior (deep <-> ocean).
  return light * 0.75 + threshold * 0.65 > 0.88 ? "ocean" : "deep";
}

function buildFaceCells(
  expression: MascotExpression,
  ox: number,
  oy: number,
  squashed: boolean,
): Map<string, { tone: PixelTone; role: PixelCell["role"] }> {
  const face = new Map<string, { tone: PixelTone; role: PixelCell["role"] }>();
  const put = (x: number, y: number, tone: PixelTone, role: PixelCell["role"]) => {
    face.set(`${x},${y}`, { tone, role });
  };

  // Base anchor for eyes inside a 12-wide body starting at ox:
  // body cols ox..ox+11 -> eyes sit symmetrically at ox+3 and ox+8.
  const eyeY = squashed ? oy + 3 : oy + 4;
  const mouthY = squashed ? oy + 6 : oy + 7;

  switch (expression) {
    case "idle": {
      put(ox + 3, eyeY, "cloud", "eye");
      put(ox + 3, eyeY + 1, "cloud", "eye");
      put(ox + 8, eyeY, "cloud", "eye");
      put(ox + 8, eyeY + 1, "cloud", "eye");
      put(ox + 4, mouthY, "cloud", "mouth");
      put(ox + 5, mouthY + 1, "cloud", "mouth");
      put(ox + 6, mouthY + 1, "cloud", "mouth");
      put(ox + 7, mouthY, "cloud", "mouth");
      break;
    }
    case "laughing": {
      // ^ ^ chevron eyes
      put(ox + 2, eyeY + 1, "cloud", "eye");
      put(ox + 3, eyeY, "cloud", "eye");
      put(ox + 4, eyeY + 1, "cloud", "eye");
      put(ox + 7, eyeY + 1, "cloud", "eye");
      put(ox + 8, eyeY, "cloud", "eye");
      put(ox + 9, eyeY + 1, "cloud", "eye");
      // light cheek accents + wide grin
      put(ox + 2, mouthY, "light", "mouth");
      put(ox + 9, mouthY, "light", "mouth");
      put(ox + 4, mouthY, "cloud", "mouth");
      put(ox + 5, mouthY, "cloud", "mouth");
      put(ox + 6, mouthY, "cloud", "mouth");
      put(ox + 7, mouthY, "cloud", "mouth");
      put(ox + 5, mouthY + 1, "cloud", "mouth");
      put(ox + 6, mouthY + 1, "cloud", "mouth");
      break;
    }
    case "surprised": {
      // Wide 2x2 eyes + 2x2 "o" mouth
      put(ox + 2, eyeY, "cloud", "eye");
      put(ox + 3, eyeY, "cloud", "eye");
      put(ox + 2, eyeY + 1, "cloud", "eye");
      put(ox + 3, eyeY + 1, "cloud", "eye");
      put(ox + 8, eyeY, "cloud", "eye");
      put(ox + 9, eyeY, "cloud", "eye");
      put(ox + 8, eyeY + 1, "cloud", "eye");
      put(ox + 9, eyeY + 1, "cloud", "eye");
      put(ox + 5, mouthY, "cloud", "mouth");
      put(ox + 6, mouthY, "cloud", "mouth");
      put(ox + 5, mouthY + 1, "cloud", "mouth");
      put(ox + 6, mouthY + 1, "cloud", "mouth");
      break;
    }
    case "sleepy": {
      // Half-closed horizontal lids
      put(ox + 2, eyeY + 1, "light", "eye");
      put(ox + 3, eyeY + 1, "light", "eye");
      put(ox + 8, eyeY + 1, "light", "eye");
      put(ox + 9, eyeY + 1, "light", "eye");
      put(ox + 5, mouthY + 1, "light", "mouth");
      put(ox + 6, mouthY + 1, "light", "mouth");
      break;
    }
    case "focused": {
      // Narrowed gaze shifted 1px right toward work
      put(ox + 3, eyeY + 1, "cloud", "eye");
      put(ox + 4, eyeY + 1, "cloud", "eye");
      put(ox + 8, eyeY + 1, "cloud", "eye");
      put(ox + 9, eyeY + 1, "cloud", "eye");
      put(ox + 5, mouthY + 1, "light", "mouth");
      put(ox + 6, mouthY + 1, "light", "mouth");
      put(ox + 7, mouthY + 1, "light", "mouth");
      break;
    }
    case "sad": {
      // Droopy angled eyes + inverted 4px frown centered at ox+5.5
      put(ox + 3, eyeY, "cloud", "eye");
      put(ox + 2, eyeY + 1, "cloud", "eye");
      put(ox + 3, eyeY + 1, "cloud", "eye");
      put(ox + 8, eyeY, "cloud", "eye");
      put(ox + 8, eyeY + 1, "cloud", "eye");
      put(ox + 9, eyeY + 1, "cloud", "eye");
      put(ox + 4, mouthY + 1, "cloud", "mouth");
      put(ox + 5, mouthY, "cloud", "mouth");
      put(ox + 6, mouthY, "cloud", "mouth");
      put(ox + 7, mouthY + 1, "cloud", "mouth");
      break;
    }
  }

  return face;
}

export interface BuildMascotOptions {
  /** Alternates waving arm or running foot phase (0 or 1). */
  frame?: 0 | 1;
}

/**
 * Generates the deterministic 16x16 pixel grid for One Pixel ("Pip")
 * given an expression and pose. Every coordinate is integer-aligned.
 */
export function buildOnePixelGrid(
  expression: MascotExpression = "idle",
  pose: MascotPose = "standing",
  options: BuildMascotOptions = {},
): PixelCell[] {
  const frame = options.frame ?? 0;
  const cells: PixelCell[] = [];

  const squashed = expression === "sad" && pose === "standing";
  const bodyWidth = 12;
  const bodyHeight = squashed ? 10 : pose === "asleep-dissolving" ? 11 : 12;

  const ox =
    pose === "waving" || pose === "pointing" ? 1 : 2;
  const oy = squashed
    ? 6
    : pose === "asleep-dissolving"
      ? 4
      : 3;

  const face = buildFaceCells(expression, ox, oy, squashed);

  const pushCell = (
    x: number,
    y: number,
    tone: PixelTone,
    role: PixelCell["role"],
    perimeter = false,
  ) => {
    const bayer = bayerThreshold(x, y);
    const [scatterX, scatterY] = scatterVector(x, y, bayer);
    cells.push({
      x,
      y,
      tone,
      role,
      bayer,
      scatterX,
      scatterY,
      perimeter,
    });
  };

  for (let row = 0; row < bodyHeight; row++) {
    const y = oy + row;
    // Running pose leans upper half 1px forward (+x)
    const leanX = pose === "running" && row < 5 ? 1 : 0;

    for (let col = 0; col < bodyWidth; col++) {
      const x = ox + col + leanX;
      const isEdge =
        row === 0 || row === bodyHeight - 1 || col === 0 || col === bodyWidth - 1;
      const bayer = bayerThreshold(x, y);

      if (pose === "mid-dissolve") {
        // Left & bottom fade away first using Bayer threshold.
        const progress = ((col / (bodyWidth - 1)) * 0.65 + (1 - row / (bodyHeight - 1)) * 0.35);
        const keepScore = progress + bayer * 0.55;
        if (keepScore < 0.62) continue;
      }

      if (pose === "asleep-dissolving" && isEdge && bayer < 0.24) {
        // Detached sleepy pixel dust drifting 1px outward from top/side perimeter.
        const driftX = col === 0 ? x - 1 : col === bodyWidth - 1 ? x + 1 : x;
        const driftY = row === 0 ? y - 1 : y;
        if (driftX >= 0 && driftX < 16 && driftY >= 0 && driftY < 16) {
          pushCell(driftX, driftY, "ocean", "trail", true);
        }
        continue;
      }

      const faceKey = `${ox + col},${y}`;
      const facePixel = face.get(faceKey);
      if (facePixel) {
        pushCell(x, y, facePixel.tone, facePixel.role, false);
        continue;
      }

      const shade = bodyShadeAt(x, y, ox + leanX, oy, bodyWidth, bodyHeight);
      if (pose === "mid-dissolve" && isEdge && bayer < 0.45) {
        const dx = col < 4 ? -1 : col > 7 ? 1 : 0;
        const dy = row > 7 ? 1 : -1;
        pushCell(
          Math.max(0, Math.min(15, x + dx)),
          Math.max(0, Math.min(15, y + dy)),
          shade,
          "trail",
          true,
        );
        continue;
      }

      pushCell(x, y, shade, "body", isEdge);
    }
  }

  // Grounding feet for upright poses
  if (!squashed && pose !== "asleep-dissolving" && pose !== "mid-dissolve") {
    if (pose === "running") {
      if (frame === 0) {
        pushCell(3, 15, "deep", "limb");
        pushCell(4, 15, "ocean", "limb");
        pushCell(11, 15, "deep", "limb");
        pushCell(12, 15, "deep", "limb");
      } else {
        pushCell(5, 15, "deep", "limb");
        pushCell(6, 15, "deep", "limb");
        pushCell(9, 15, "deep", "limb");
        pushCell(10, 15, "ocean", "limb");
      }
    } else {
      pushCell(ox + 2, 15, "deep", "limb");
      pushCell(ox + 3, 15, "deep", "limb");
      pushCell(ox + 8, 15, "deep", "limb");
      pushCell(ox + 9, 15, "deep", "limb");
    }
  }

  // Waving arm (3 pixels on right side)
  if (pose === "waving") {
    if (frame === 0) {
      pushCell(13, 8, "deep", "limb");
      pushCell(14, 7, "ocean", "limb");
      pushCell(14, 6, "light", "limb");
    } else {
      pushCell(13, 9, "deep", "limb");
      pushCell(14, 9, "ocean", "limb");
      pushCell(15, 8, "light", "limb");
    }
  }

  // Pointing arm (extended 3px pointer right)
  if (pose === "pointing") {
    pushCell(13, 9, "deep", "limb");
    pushCell(14, 9, "ocean", "limb");
    pushCell(15, 9, "light", "limb");
  }

  // Running Bayer trail behind left edge
  if (pose === "running") {
    pushCell(1, 6, "ocean", "trail");
    pushCell(0, 7, "light", "trail");
    pushCell(1, 10, "deep", "trail");
    pushCell(0, 11, "light", "trail");
    pushCell(1, 13, "ocean", "trail");
  }

  // Sleepy floating pixel 'z'
  if (expression === "sleepy" || pose === "asleep-dissolving") {
    pushCell(11, 0, "light", "zzz");
    pushCell(12, 0, "light", "zzz");
    pushCell(13, 0, "light", "zzz");
    pushCell(12, 1, "light", "zzz");
    pushCell(11, 2, "light", "zzz");
    pushCell(12, 2, "light", "zzz");
    pushCell(13, 2, "light", "zzz");
  }

  // The ONE signature orange spark pixel (--hero-wave-stop-5)
  if (squashed) {
    // Fallen onto the baseline beside him on 404
    pushCell(15, 15, "accent", "accent");
  } else if (expression === "surprised") {
    pushCell(ox + bodyWidth, 1, "accent", "accent");
  } else if (pose === "running") {
    pushCell(15, 2, "accent", "accent");
  } else if (pose === "waving" || pose === "pointing") {
    pushCell(13, 2, "accent", "accent");
  } else if (pose === "asleep-dissolving") {
    pushCell(14, 3, "accent", "accent");
  } else {
    pushCell(14, 2, "accent", "accent");
  }

  return cells;
}

/**
 * Computes pixel coordinates for a 1-unit stepped die-cut sticker outline
 * around all occupied cells (used when emitting static sticker SVGs).
 */
export function buildDieCutOutlineCells(
  cells: PixelCell[],
): Array<{ x: number; y: number }> {
  const occupied = new Set(cells.map((c) => `${c.x},${c.y}`));
  const outline = new Set<string>();
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [-1, -1],
    [1, -1],
    [-1, 1],
  ];

  for (const cell of cells) {
    outline.add(`${cell.x},${cell.y}`);
    for (const [dx, dy] of dirs) {
      const nx = cell.x + dx;
      const ny = cell.y + dy;
      if (!occupied.has(`${nx},${ny}`)) {
        outline.add(`${nx},${ny}`);
      }
    }
  }

  return Array.from(outline).map((key) => {
    const [x, y] = key.split(",").map(Number);
    return { x, y };
  });
}

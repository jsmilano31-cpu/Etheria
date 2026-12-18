export interface WebGLSupportReport {
  supported: boolean;
  version: "webgl2" | "webgl" | null;
  reason?: "ssr" | "unavailable";
}

/**
 * Safely checks whether the current runtime supports WebGL without throwing
 * or accessing DOM globals during server-side rendering.
 */
export function detectWebGLSupport(): WebGLSupportReport {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return {
      supported: false,
      version: null,
      reason: "ssr",
    };
  }

  try {
    const canvas = document.createElement("canvas");
    const webgl2 = canvas.getContext("webgl2");
    if (webgl2) {
      webgl2.getExtension("WEBGL_lose_context")?.loseContext();
      return { supported: true, version: "webgl2" };
    }

    const webgl1 = canvas.getContext("webgl");
    if (webgl1) {
      webgl1.getExtension("WEBGL_lose_context")?.loseContext();
      return { supported: true, version: "webgl" };
    }
  } catch {
    return {
      supported: false,
      version: null,
      reason: "unavailable",
    };
  }

  return {
    supported: false,
    version: null,
    reason: "unavailable",
  };
}

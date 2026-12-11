export type ProbeState = "checking" | "found" | "missing" | "invalid";

export interface ProbeResult {
  state: ProbeState;
  bytes?: number;
  detail?: string;
}

/**
 * Verifies a GLB really exists. Vite's dev server answers unknown paths with
 * index.html (HTTP 200), so we validate the glTF magic header instead of
 * trusting the status code.
 */
export async function probeGlb(url: string, signal?: AbortSignal): Promise<ProbeResult> {
  try {
    const res = await fetch(url, { signal, cache: "no-cache" });
    if (!res.ok) return { state: "missing", detail: `HTTP ${res.status}` };
    const type = res.headers.get("content-type") ?? "";
    if (type.includes("text/html")) return { state: "missing", detail: "Not found" };
    const reader = res.body?.getReader();
    if (!reader) return { state: "invalid", detail: "No readable body" };
    const first = await reader.read();
    const len = Number(res.headers.get("content-length")) || undefined;
    void reader.cancel();
    const head = first.value ? new TextDecoder().decode(first.value.slice(0, 4)) : "";
    if (head !== "glTF") return { state: "invalid", detail: "File is not a binary glTF (GLB)" };
    return { state: "found", bytes: len };
  } catch (e) {
    if ((e as Error).name === "AbortError") return { state: "checking" };
    return { state: "missing", detail: (e as Error).message };
  }
}

export function detectWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}

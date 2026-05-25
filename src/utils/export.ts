import type { PlanState, Phase, Zone } from "../types";

export function exportPlanJson(plan: PlanState): void {
  const data = JSON.stringify({ ...plan, meta: { ...plan.meta, modified: new Date().toISOString() } }, null, 2);
  downloadFile(data, `${plan.meta.name || "landscape-plan"}.json`, "application/json");
}

export function importPlanJson(file: File): Promise<PlanState> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string);
        if (!parsed.zones || !parsed.phases) {
          reject(new Error("Invalid plan file: missing required fields"));
          return;
        }
        resolve(parsed as PlanState);
      } catch {
        reject(new Error("Failed to parse plan file"));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsText(file);
  });
}

export function exportPhaseSummary(phases: Phase[], zones: Zone[]): void {
  const lines: string[] = [`# Landscape Master Plan — Phase Summary\n`];
  for (const phase of phases) {
    const phaseZones = zones.filter((z) => z.phase === phase.id);
    lines.push(`## ${phase.label}: ${phase.description}`);
    lines.push(`Zones: ${phaseZones.length}\n`);
    for (const zone of phaseZones) {
      lines.push(`### ${zone.name}`);
      if (zone.items.length > 0) {
        lines.push("**Tasks:**");
        zone.items.forEach((item) => lines.push(`- ${item}`));
      }
      if (zone.notes) lines.push(`\n*Notes: ${zone.notes}*`);
      lines.push("");
    }
  }
  downloadFile(lines.join("\n"), "phase-summary.md", "text/markdown");
}

function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportCanvasPng(svgElement: SVGSVGElement): void {
  const serializer = new XMLSerializer();
  const svgStr = serializer.serializeToString(svgElement);
  const blob = new Blob([svgStr], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = svgElement.clientWidth * 2;
    canvas.height = svgElement.clientHeight * 2;
    const ctx = canvas.getContext("2d")!;
    ctx.scale(2, 2);
    ctx.drawImage(img, 0, 0);
    URL.revokeObjectURL(url);
    canvas.toBlob((b) => {
      if (!b) return;
      const link = document.createElement("a");
      link.download = "landscape-plan.png";
      link.href = URL.createObjectURL(b);
      link.click();
    });
  };
  img.src = url;
}

import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GameErrorBoundary } from "@/components/shell/GameErrorBoundary";
import { LoadingShell } from "@/components/shell/LoadingShell";
import { TitleExperience } from "@/components/shell/TitleExperience";
import { detectWebGLSupport } from "@/lib/webgl";
import { saveService } from "@/services/save/SaveService";
import { createFreshSaveData } from "@/services/save/saveSchema";

describe("Application shell & title screen", () => {
  beforeEach(() => {
    saveService.clearLocalSave();
  });

  it("renders the ETHERIA title screen with canonical tagline and New Journey action", () => {
    render(<TitleExperience />);

    expect(screen.getByRole("heading", { name: "ETHERIA" })).toBeInTheDocument();
    expect(screen.getByText("A world worth getting lost in.")).toBeInTheDocument();

    const startLink = screen.getByRole("link", { name: "New Journey" });
    expect(startLink).toHaveAttribute("href", "/play?mode=new");
    expect(screen.queryByRole("link", { name: /^continue$/i })).not.toBeInTheDocument();
  });

  it("shows Continue action on title screen when a saved journey exists", async () => {
    saveService.writeLocalSave(createFreshSaveData());
    render(<TitleExperience />);

    const continueLink = await screen.findByRole("link", { name: "Continue" });
    expect(continueLink).toHaveAttribute("href", "/play?mode=continue");
  });

  it("renders LoadingShell with accessible status role", () => {
    render(<LoadingShell statusMessage="Checking graphics capability..." progress={40} />);

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText("Checking graphics capability...")).toBeInTheDocument();
  });

  it("detects WebGL unavailability gracefully without throwing", () => {
    const getContextSpy = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

    const report = detectWebGLSupport();
    expect(report.supported).toBe(false);
    expect(report.version).toBeNull();
    expect(report.reason).toBe("unavailable");

    getContextSpy.mockRestore();
  });

  it("returns an SSR-safe report when window is unavailable", () => {
    const originalWindow = globalThis.window;
    vi.stubGlobal("window", undefined);
    try {
      const report = detectWebGLSupport();
      expect(report).toEqual({
        supported: false,
        version: null,
        reason: "ssr",
      });
    } finally {
      vi.stubGlobal("window", originalWindow);
    }
  });

  it("renders recovery UI when GameErrorBoundary catches a runtime failure", () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    function FaultyComponent(): never {
      throw new Error("Simulated client shell crash");
    }

    render(
      <GameErrorBoundary>
        <FaultyComponent />
      </GameErrorBoundary>,
    );

    expect(screen.getByRole("heading", { name: "The Passage Unraveled" })).toBeInTheDocument();
    expect(screen.getByText("Simulated client shell crash")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry Session" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Return to Title" })).toHaveAttribute("href", "/");

    consoleSpy.mockRestore();
  });
});

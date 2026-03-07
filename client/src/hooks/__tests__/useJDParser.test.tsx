import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { act } from "react";
import * as parserModule from "@/services/parser";
import { useJDParser } from "@/hooks/useJDParser";

vi.mock("../../services/parser");

const mockAnalysis = {
  keywords: ["react", "typescript", "node"],
  responsibilities: ["Managed a team", "Built React app"],
  coverageScore: 60,
  matchedKeywords: ["react", "typescript"],
  missingKeywords: ["node"],
  bulletSuggestions: ["Demonstrated experience with node"],
};

describe("useJDParser", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("analyze", () => {
    it("should analyze job description successfully", async () => {
      vi.mocked(parserModule.analyzeJobDescription).mockResolvedValueOnce(
        mockAnalysis,
      );

      const { result } = renderHook(() => useJDParser());

      let analysis = null;
      await act(async () => {
        analysis = await result.current.analyze("job-123");
      });

      expect(analysis).toEqual(mockAnalysis);
      expect(parserModule.analyzeJobDescription).toHaveBeenCalledWith(
        "job-123",
      );
    });

    it("should set analysis in state", async () => {
      vi.mocked(parserModule.analyzeJobDescription).mockResolvedValueOnce(
        mockAnalysis,
      );

      const { result } = renderHook(() => useJDParser());

      await act(async () => {
        await result.current.analyze("job-123");
      });

      await waitFor(() => {
        expect(result.current.analysis).toEqual(mockAnalysis);
      });
    });

    it("should handle error", async () => {
      vi.mocked(parserModule.analyzeJobDescription).mockRejectedValueOnce(
        new Error("Analysis failed"),
      );

      const { result } = renderHook(() => useJDParser());

      let analysis = null;
      await act(async () => {
        analysis = await result.current.analyze("job-123");
      });

      expect(analysis).toBeNull();

      await waitFor(() => {
        expect(result.current.error).toBe("Analysis failed");
      });
    });

    it("should set loading state during analysis", async () => {
      let resolveAnalysis: ((value: typeof mockAnalysis) => void) | undefined;
      vi.mocked(parserModule.analyzeJobDescription).mockImplementation(
        () =>
          new Promise<typeof mockAnalysis>((resolve) => {
            resolveAnalysis = resolve;
          }),
      );

      const { result } = renderHook(() => useJDParser());

      expect(result.current.loading).toBe(false);

      let pendingAnalysis: Promise<unknown> | null = null;
      await act(async () => {
        pendingAnalysis = result.current.analyze("job-123");
      });

      await waitFor(() => {
        expect(result.current.loading).toBe(true);
      });

      const resolveDeferred = resolveAnalysis;
      if (!resolveDeferred) {
        throw new Error("Expected analysis resolver to be initialized");
      }
      resolveDeferred(mockAnalysis);

      if (pendingAnalysis) {
        await act(async () => {
          await pendingAnalysis;
        });
      }

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });
    });
  });

  describe("reset", () => {
    it("should reset analysis and error state", async () => {
      vi.mocked(parserModule.analyzeJobDescription).mockResolvedValue(
        mockAnalysis,
      );

      const { result } = renderHook(() => useJDParser());

      await act(async () => {
        await result.current.analyze("job-123");
      });

      await waitFor(() => {
        expect(result.current.analysis).toEqual(mockAnalysis);
      });

      vi.clearAllMocks();
      vi.mocked(parserModule.analyzeJobDescription).mockResolvedValue(
        mockAnalysis,
      );

      act(() => {
        result.current.reset();
      });

      await waitFor(() => {
        expect(result.current.analysis).toBeNull();
        expect(result.current.error).toBeNull();
      });
    });
  });
});

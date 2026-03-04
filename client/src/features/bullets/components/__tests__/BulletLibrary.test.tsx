import { describe, it, expect, vi } from "vitest";

import BulletLibrary from "@/features/bullets/components/BulletLibrary";

vi.mock("@/features/bullets/bulletsApi", () => ({
  useGetBulletsQuery: vi.fn(() => ({
    data: [],
    isLoading: false,
    error: null,
  })),
  useCreateBulletMutation: vi.fn(() => [
    vi.fn(),
    { isLoading: false, error: null },
  ]),
  useUpdateBulletMutation: vi.fn(() => [
    vi.fn(),
    { isLoading: false, error: null },
  ]),
  useDeleteBulletMutation: vi.fn(() => [
    vi.fn(),
    { isLoading: false, error: null },
  ]),
}));

vi.mock("@/services/workHistory", () => ({
  getWorkHistoryList: vi.fn().mockResolvedValue([]),
  getBulletsByWorkHistory: vi.fn().mockResolvedValue([]),
  linkBullet: vi.fn().mockResolvedValue(undefined),
  unlinkBullet: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/app/hooks", () => ({
  useAppDispatch: vi.fn(() => vi.fn()),
}));

describe("BulletLibrary", () => {
  it("exports a component function", () => {
    expect(typeof BulletLibrary).toBe("function");
  });
});

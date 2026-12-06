import { vi } from "vitest";

export const mockRouter = {
  push: vi.fn(),
  replace: vi.fn(),
  prefetch: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  refresh: vi.fn(),
};

export let mockPathname = "/";
export let mockSearchParams = new URLSearchParams();
export let mockParams: Record<string, string | string[]> = {};

export function setMockNavigationState(opts: {
  pathname?: string;
  search?: string;
  params?: Record<string, string | string[]>;
}) {
  if (opts.pathname !== undefined) mockPathname = opts.pathname;
  if (opts.search !== undefined) mockSearchParams = new URLSearchParams(opts.search);
  if (opts.params !== undefined) mockParams = opts.params;
}

export function resetMockNavigation() {
  mockPathname = "/";
  mockSearchParams = new URLSearchParams();
  mockParams = {};
  mockRouter.push.mockReset();
  mockRouter.replace.mockReset();
  mockRouter.prefetch.mockReset();
  mockRouter.back.mockReset();
  mockRouter.forward.mockReset();
  mockRouter.refresh.mockReset();
}

export const useRouter = () => mockRouter;
export const usePathname = () => mockPathname;
export const useSearchParams = () => mockSearchParams;
export const useParams = () => mockParams;
export const redirect = vi.fn();
export const notFound = vi.fn();

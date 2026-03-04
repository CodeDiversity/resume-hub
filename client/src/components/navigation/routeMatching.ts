import type { NavigationDestination, NavigationGroup } from '@/components/navigation/navigationModel';

export interface ActiveNavigationMatch {
  activeGroupId: string;
  activeItemId: string;
  activePath: string;
  activeParentId: string | null;
  activeChildId: string | null;
}

const escapeRegex = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizePathname = (pathname: string): string => {
  if (!pathname) {
    return '/';
  }

  const [withoutQueryOrHash] = pathname.split(/[?#]/);
  if (!withoutQueryOrHash || withoutQueryOrHash === '/') {
    return '/';
  }

  const withLeadingSlash = withoutQueryOrHash.startsWith('/') ? withoutQueryOrHash : `/${withoutQueryOrHash}`;
  return withLeadingSlash.replace(/\/+$/, '');
};

const toPatternRegex = (pattern: string): RegExp => {
  const normalizedPattern = normalizePathname(pattern);
  const segments = normalizedPattern
    .split('/')
    .filter(Boolean)
    .map((segment) => (segment.startsWith(':') ? '[^/]+' : escapeRegex(segment)));
  return new RegExp(`^/${segments.join('/')}$`);
};

const matchesExactOrBoundary = (pathname: string, targetPath: string): boolean => {
  const normalizedPath = normalizePathname(pathname);
  const normalizedTarget = normalizePathname(targetPath);

  return normalizedPath === normalizedTarget || normalizedPath.startsWith(`${normalizedTarget}/`);
};

const matchesRoutePattern = (pathname: string, pattern: string): boolean => {
  const normalizedPath = normalizePathname(pathname);
  if (!pattern.includes(':')) {
    return matchesExactOrBoundary(normalizedPath, pattern);
  }

  return toPatternRegex(pattern).test(normalizedPath);
};

const matchesDestination = (pathname: string, destination: NavigationDestination): boolean => {
  if (matchesRoutePattern(pathname, destination.path)) {
    return true;
  }

  return destination.matchPaths?.some((pattern) => matchesRoutePattern(pathname, pattern)) ?? false;
};

const sortedByOrder = <T extends { order: number }>(items: T[]): T[] => [...items].sort((a, b) => a.order - b.order);

export const resolveActiveNavigation = (
  pathname: string,
  groups: NavigationGroup[],
): ActiveNavigationMatch | null => {
  for (const group of sortedByOrder(groups)) {
    for (const item of sortedByOrder(group.items)) {
      const children = item.children ? sortedByOrder(item.children) : [];

      for (const child of children) {
        if (matchesDestination(pathname, child)) {
          return {
            activeGroupId: group.id,
            activeItemId: item.id,
            activePath: child.path,
            activeParentId: item.id,
            activeChildId: child.id,
          };
        }
      }

      if (matchesDestination(pathname, item)) {
        return {
          activeGroupId: group.id,
          activeItemId: item.id,
          activePath: item.path,
          activeParentId: children.length > 0 ? item.id : null,
          activeChildId: null,
        };
      }
    }
  }

  return null;
};


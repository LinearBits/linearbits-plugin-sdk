import { createContext, createElement, useContext, type ReactNode } from 'react';
import { useExtensionHost } from './host.js';
import type { ExtensionWorkspaceContext } from './types.js';

export const DEFAULT_EXTENSION_CONTEXT: ExtensionWorkspaceContext = Object.freeze({
  route: 'home',
  path: '/',
  search: '',
  problemId: null,
  lessonId: null,
  courseId: null,
  language: 'python',
  theme: 'dark',
  canvasMode: null,
});

const ExtensionWorkspaceContextState = createContext<ExtensionWorkspaceContext | null>(null);

/** Rendered by Linear Pad around extension subtrees to supply live workspace context. */
export function ExtensionContextProvider({
  context,
  children,
}: {
  context: ExtensionWorkspaceContext;
  children?: ReactNode;
}) {
  return createElement(ExtensionWorkspaceContextState.Provider, { value: context }, children);
}

/**
 * Reactive workspace context for extension panels, studio actions, and pages.
 * Reads from `ExtensionContextProvider` when mounted, falling back to `host.context`.
 */
export function useExtensionContext(): ExtensionWorkspaceContext {
  const provided = useContext(ExtensionWorkspaceContextState);
  const host = useExtensionHost();
  return provided ?? host.context ?? DEFAULT_EXTENSION_CONTEXT;
}

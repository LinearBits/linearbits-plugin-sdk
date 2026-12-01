import { createContext, createElement, useContext, type ReactNode } from 'react';
import type { ExtensionHost } from './types.js';

const ExtensionHostContext = createContext<ExtensionHost | null>(null);

/** Rendered by Linear Pad around every extension component. Extensions do not render it. */
export function ExtensionHostProvider({
  host,
  children,
}: {
  host: ExtensionHost;
  children?: ReactNode;
}) {
  return createElement(ExtensionHostContext.Provider, { value: host }, children);
}

/** The host API for the extension that owns the calling component. */
export function useExtensionHost(): ExtensionHost {
  const host = useContext(ExtensionHostContext);
  if (!host) {
    throw new Error(
      'useExtensionHost() must be called from an extension component rendered by Linear Pad',
    );
  }
  return host;
}

export interface JarvisNavigation { kind: 'navigation'; route: string; label: string; requiresUserActivation: true; executionVerified: false }
export function resolveJarvisNavigation(input: unknown): JarvisNavigation | null;

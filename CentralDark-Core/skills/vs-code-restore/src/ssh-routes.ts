export type SshRoute = { name: 'ACTIVE_SSH' | 'CONTABO'; alias: string; options: readonly string[] };

/** Never guess a different VPS when a remote authority is invalid or ambiguous. */
export function resolveSshRoutes(remoteName: string | undefined, authorities: readonly string[]): SshRoute[] {
  if (!remoteName) return [{ name: 'CONTABO', alias: 'contabo', options: [] }];
  if (remoteName !== 'ssh-remote') return [];
  const prefix = 'ssh-remote+';
  const aliases = [...new Set(authorities.filter(value => value.startsWith(prefix)).map(value => value.slice(prefix.length)))];
  if (aliases.length !== 1 || !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,252}$/.test(aliases[0])) return [];
  return [{ name: 'ACTIVE_SSH', alias: aliases[0], options: [] }];
}

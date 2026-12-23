/** Bazzite's GPU process can crash on startup (#47); other Linux systems keep acceleration. */
export function useSoftwareRendering(env: Record<string, string | undefined>, osRelease: string): boolean {
  if (env.HYRULE_TRACKER_GPU === '1') return false;
  if (env.HYRULE_TRACKER_GPU === '0') return true;
  return /^(?:ID|VARIANT_ID)=["']?bazzite["']?\s*$/m.test(osRelease);
}

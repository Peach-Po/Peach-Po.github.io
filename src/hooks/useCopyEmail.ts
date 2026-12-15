import { useCopyText, type CopyStatus } from './useCopyText';

export type { CopyStatus };

export interface UseCopyEmailResult {
  status: CopyStatus;
  copied: boolean;
  copyEmail: () => Promise<void>;
}

export function useCopyEmail(email: string, resetDelayMs = 2000): UseCopyEmailResult {
  const { status, copied, copy } = useCopyText(email, resetDelayMs);
  return {
    status,
    copied,
    copyEmail: copy,
  };
}

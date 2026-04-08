'use client';

import { useRouter } from 'next/navigation';
import { SyncStatus } from './SyncStatus';

interface SyncControllerProps {
  lastSync: string | null;
  nextSync: string | null;
}

/**
 * Thin client wrapper around SyncStatus.
 * Handles onSyncComplete by refreshing the server component data via router.refresh().
 * Server components cannot pass functions to client components — this solves that.
 */
export function SyncController({ lastSync, nextSync }: SyncControllerProps) {
  const router = useRouter();

  return (
    <SyncStatus
      lastSync={lastSync}
      nextSync={nextSync}
      onSyncComplete={() => router.refresh()}
    />
  );
}

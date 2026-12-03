'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ACCOUNT_TYPES } from '@/constants/domain-constants';

export default function ReceivablesPayablesRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const type = (params.get('type') || '').toUpperCase();
    params.delete('type');
    const queryString = params.toString();
    const targetPath =
      type === ACCOUNT_TYPES.RECEIVABLE ? '/accounts/receivables' : '/accounts/payables';
    router.replace(queryString ? `${targetPath}?${queryString}` : targetPath);
  }, [router]);

  return null;
}

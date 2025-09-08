'use client';

import { Suspense, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import IssuesList from './IssuesList';
import { Skeleton } from '@/components/ui/skeleton';
import { ProtectedRoute } from '@/components/auth/protected-route';

export default function IssuesPage() {
  return (
    <ProtectedRoute requiredPermissions={["issues.view"]}>
      <Suspense fallback={
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <Skeleton className="h-8 w-64 mb-2" />
              <Skeleton className="h-4 w-96" />
            </div>
            <div className="flex gap-3">
              <Skeleton className="h-10 w-64" />
              <Skeleton className="h-10 w-32" />
            </div>
          </div>
          <Skeleton className="h-96 w-full" />
        </div>
      }>
        <IssuesList />
      </Suspense>
    </ProtectedRoute>
  );
}

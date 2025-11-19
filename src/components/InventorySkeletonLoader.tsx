/**
 * Skeleton Loader for Inventory Table
 * 
 * Shows placeholder rows immediately while data loads
 * Makes the app feel instant, like Amazon Seller Central
 */

import { Skeleton } from './ui/skeleton';

interface InventorySkeletonLoaderProps {
  rows?: number;
}

export function InventorySkeletonLoader({ rows = 10 }: InventorySkeletonLoaderProps) {
  return (
    <div className="border rounded-lg overflow-hidden">
      {/* Table Header Skeleton */}
      <div className="bg-gray-50 border-b px-4 py-3 flex gap-4">
        <Skeleton className="h-4 w-8" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-20" />
      </div>

      {/* Table Rows Skeleton */}
      <div className="divide-y">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="px-4 py-3 flex gap-4 items-center">
            <Skeleton className="h-4 w-8" />
            <Skeleton className="h-10 w-10 rounded" /> {/* Image */}
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-32" />
            </div>
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-8 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}

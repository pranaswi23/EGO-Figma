/**
 * Virtual Scrolling Inventory Table
 * 
 * Only renders visible rows for massive performance improvement:
 * - Normal table: 10,000 products = 10,000 DOM elements = SLOW
 * - Virtual table: 10,000 products = ~20 DOM elements = FAST
 * 
 * Works like Amazon Seller Central - handles huge datasets smoothly
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { SimpleInventoryTable } from './SimpleInventoryTable';

interface VirtualInventoryTableProps {
  items: any[];
  itemsPerPage: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  loading?: boolean;
}

const ROW_HEIGHT = 80; // Approximate height of each row in pixels
const VIEWPORT_HEIGHT = 600; // Height of the scrollable area

export function VirtualInventoryTable({
  items,
  itemsPerPage,
  currentPage,
  onPageChange,
  loading = false
}: VirtualInventoryTableProps) {
  const [scrollTop, setScrollTop] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Calculate which items are visible
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, items.length);
  const visibleItems = items.slice(startIndex, endIndex);

  // Calculate virtual scrolling parameters
  const totalHeight = visibleItems.length * ROW_HEIGHT;
  const visibleStartIndex = Math.floor(scrollTop / ROW_HEIGHT);
  const visibleEndIndex = Math.min(
    visibleStartIndex + Math.ceil(VIEWPORT_HEIGHT / ROW_HEIGHT) + 1,
    visibleItems.length
  );

  // Only render visible rows + buffer
  const renderItems = visibleItems.slice(
    Math.max(0, visibleStartIndex - 2),
    Math.min(visibleItems.length, visibleEndIndex + 2)
  );

  const offsetY = Math.max(0, (visibleStartIndex - 2) * ROW_HEIGHT);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  // Reset scroll when page changes
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
      setScrollTop(0);
    }
  }, [currentPage]);

  // If we have a small dataset (< 100 items), don't use virtual scrolling
  // Just use the regular table for simplicity
  if (visibleItems.length < 100) {
    return (
      <SimpleInventoryTable
        items={visibleItems}
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        onPageChange={onPageChange}
        loading={loading}
      />
    );
  }

  // For large datasets, use virtual scrolling
  return (
    <div>
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        style={{
          height: `${VIEWPORT_HEIGHT}px`,
          overflowY: 'auto',
          position: 'relative'
        }}
        className="border rounded-lg"
      >
        <div style={{ height: `${totalHeight}px`, position: 'relative' }}>
          <div
            style={{
              position: 'absolute',
              top: `${offsetY}px`,
              width: '100%'
            }}
          >
            <SimpleInventoryTable
              items={renderItems}
              itemsPerPage={itemsPerPage}
              currentPage={currentPage}
              onPageChange={onPageChange}
              loading={loading}
              hideControls={true} // Hide pagination inside virtual scroller
            />
          </div>
        </div>
      </div>

      {/* Pagination controls below virtual scroller */}
      <div className="mt-4">
        <SimpleInventoryTable
          items={[]} // Empty items, we just want the controls
          itemsPerPage={itemsPerPage}
          currentPage={currentPage}
          onPageChange={onPageChange}
          loading={loading}
          onlyShowControls={true}
        />
      </div>
    </div>
  );
}

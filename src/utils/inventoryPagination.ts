/**
 * Inventory Pagination Service
 * Manages pagination state and preferences for inventory tables
 */

export type ItemsPerPageOption = 10 | 25 | 50 | 100 | 250;

export const ITEMS_PER_PAGE_OPTIONS: ItemsPerPageOption[] = [10, 25, 50, 100, 250];

const PREFERENCE_KEY = 'epic_inventory_items_per_page';
const DEFAULT_ITEMS_PER_PAGE: ItemsPerPageOption = 50;

interface PaginationState {
  currentPage: number;
  itemsPerPage: ItemsPerPageOption;
  totalItems: number;
  totalPages: number;
}

interface PaginatedResult<T> {
  items: T[];
  pagination: PaginationState;
}

class InventoryPaginationService {
  /**
   * Get user's saved items per page preference
   */
  getItemsPerPagePreference(): ItemsPerPageOption {
    try {
      const saved = localStorage.getItem(PREFERENCE_KEY);
      if (saved) {
        const value = parseInt(saved);
        if (ITEMS_PER_PAGE_OPTIONS.includes(value as ItemsPerPageOption)) {
          return value as ItemsPerPageOption;
        }
      }
    } catch (error) {
      console.error('Error loading items per page preference:', error);
    }
    return DEFAULT_ITEMS_PER_PAGE;
  }

  /**
   * Save user's items per page preference
   */
  setItemsPerPagePreference(itemsPerPage: ItemsPerPageOption): void {
    try {
      localStorage.setItem(PREFERENCE_KEY, itemsPerPage.toString());
      console.log(`📄 Items per page preference saved: ${itemsPerPage}`);
    } catch (error) {
      console.error('Error saving items per page preference:', error);
    }
  }

  /**
   * Calculate total pages
   */
  calculateTotalPages(totalItems: number, itemsPerPage: number): number {
    return Math.ceil(totalItems / itemsPerPage);
  }

  /**
   * Get paginated subset of items
   */
  paginateItems<T>(
    items: T[],
    currentPage: number,
    itemsPerPage: ItemsPerPageOption
  ): PaginatedResult<T> {
    const totalItems = items.length;
    const totalPages = this.calculateTotalPages(totalItems, itemsPerPage);
    
    // Ensure current page is within bounds
    const validPage = Math.max(1, Math.min(currentPage, totalPages || 1));
    
    // Calculate start and end indices
    const startIndex = (validPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    
    // Get subset
    const paginatedItems = items.slice(startIndex, endIndex);

    return {
      items: paginatedItems,
      pagination: {
        currentPage: validPage,
        itemsPerPage,
        totalItems,
        totalPages
      }
    };
  }

  /**
   * Get page range for pagination controls
   */
  getPageRange(currentPage: number, totalPages: number, maxVisible: number = 5): number[] {
    if (totalPages <= maxVisible) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const half = Math.floor(maxVisible / 2);
    let start = Math.max(1, currentPage - half);
    let end = Math.min(totalPages, start + maxVisible - 1);

    // Adjust if we're near the end
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }

  /**
   * Check if should show pagination controls
   */
  shouldShowPagination(totalItems: number, itemsPerPage: number): boolean {
    return totalItems > itemsPerPage;
  }

  /**
   * Get pagination info text (e.g., "Showing 1-50 of 237")
   */
  getPaginationInfo(currentPage: number, itemsPerPage: number, totalItems: number): string {
    if (totalItems === 0) {
      return 'No items';
    }

    const startItem = (currentPage - 1) * itemsPerPage + 1;
    const endItem = Math.min(currentPage * itemsPerPage, totalItems);

    return `Showing ${startItem}-${endItem} of ${totalItems}`;
  }

  /**
   * Navigate to specific page
   */
  goToPage(targetPage: number, totalPages: number): number {
    return Math.max(1, Math.min(targetPage, totalPages));
  }

  /**
   * Navigate to next page
   */
  goToNextPage(currentPage: number, totalPages: number): number {
    return Math.min(currentPage + 1, totalPages);
  }

  /**
   * Navigate to previous page
   */
  goToPreviousPage(currentPage: number): number {
    return Math.max(1, currentPage - 1);
  }

  /**
   * Navigate to first page
   */
  goToFirstPage(): number {
    return 1;
  }

  /**
   * Navigate to last page
   */
  goToLastPage(totalPages: number): number {
    return Math.max(1, totalPages);
  }
}

// Export singleton instance
export const paginationService = new InventoryPaginationService();

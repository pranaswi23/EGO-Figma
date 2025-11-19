import React from "react";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { ITEMS_PER_PAGE_OPTIONS, type ItemsPerPageOption, paginationService } from "../utils/inventoryPagination";

interface InventoryPaginationControlsProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: ItemsPerPageOption;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (itemsPerPage: ItemsPerPageOption) => void;
  className?: string;
}

export function InventoryPaginationControls({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  className = ""
}: InventoryPaginationControlsProps) {
  const pageRange = paginationService.getPageRange(currentPage, totalPages);
  const paginationInfo = paginationService.getPaginationInfo(currentPage, itemsPerPage, totalItems);

  const handleItemsPerPageChange = (value: string) => {
    const newItemsPerPage = parseInt(value) as ItemsPerPageOption;
    onItemsPerPageChange(newItemsPerPage);
  };

  if (totalItems === 0) {
    return null;
  }

  return (
    <div className={`flex items-center justify-between gap-4 flex-wrap ${className}`}>
      {/* Left side - Items per page selector */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Show</span>
        <Select value={itemsPerPage.toString()} onValueChange={handleItemsPerPageChange}>
          <SelectTrigger className="w-20">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ITEMS_PER_PAGE_OPTIONS.map(option => (
              <SelectItem key={option} value={option.toString()}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground">per page</span>
      </div>

      {/* Center - Pagination info */}
      <div className="text-sm text-muted-foreground">
        {paginationInfo}
      </div>

      {/* Right side - Page navigation (only show if multiple pages) */}
      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          {/* First page */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(paginationService.goToFirstPage())}
            disabled={currentPage === 1}
            className="h-8 w-8 p-0"
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>

          {/* Previous page */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(paginationService.goToPreviousPage(currentPage))}
            disabled={currentPage === 1}
            className="h-8 w-8 p-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          {/* Page numbers */}
          {pageRange.map(page => (
            <Button
              key={page}
              variant={page === currentPage ? "default" : "outline"}
              size="sm"
              onClick={() => onPageChange(page)}
              className={`h-8 w-8 p-0 ${
                page === currentPage 
                  ? "bg-[#7cb342] hover:bg-[#6fa039] text-white" 
                  : ""
              }`}
            >
              {page}
            </Button>
          ))}

          {/* Next page */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(paginationService.goToNextPage(currentPage, totalPages))}
            disabled={currentPage === totalPages}
            className="h-8 w-8 p-0"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          {/* Last page */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(paginationService.goToLastPage(totalPages))}
            disabled={currentPage === totalPages}
            className="h-8 w-8 p-0"
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}

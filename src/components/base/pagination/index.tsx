import { useMemo } from 'react'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, MoreHorizontal } from 'lucide-react'

import { Button } from '@components/ui/button'
import { useIsMobile } from '@hooks/use-mobile'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@components/ui/tooltip'

import { getDisplayedPages } from '@/lib/utils/pagination'
import { type PaginationProps } from './lib'

export * from './lib'

/**
 * Phân trang dạng callback (`onChangePage`) cho admin / client state.
 * Trang public (SEO) dùng `LinkPagination` (`@/components/base/link-pagination`).
 */
export function Pagination(props: PaginationProps) {
  const {
    pageCount,
    page,
    isHasPreviousPage = page > 1,
    isHasNextPage = page < pageCount,
    neighborPageCount = 1,
    jumpedPageCount = 5,
    onChangePage,
    onGoToPreviousPage = () => props.onChangePage(page - 1),
    onGoToNextPage = () => props.onChangePage(page + 1)
  } = props

  const isMobile = useIsMobile()

  const handleJumpPreviousPage = () => {
    const newPage = Math.max(1, page - jumpedPageCount)
    onChangePage(newPage)
  }

  const handleJumpNextPage = () => {
    const newPage = Math.min(pageCount, page + jumpedPageCount)
    onChangePage(newPage)
  }

  const displayedPages = useMemo(
    () => (isMobile ? [page] : getDisplayedPages(page, pageCount, neighborPageCount)),
    [neighborPageCount, page, pageCount, isMobile]
  )

  return (
    <div className='flex items-center gap-1 select-none'>
      <Button
        variant='ghost'
        size={isMobile ? 'icon' : 'default'}
        disabled={!isHasPreviousPage}
        onClick={onGoToPreviousPage}
      >
        <ChevronLeft />
      </Button>

      {displayedPages.map((displayedPage) => {
        if (displayedPage === -Infinity) {
          return (
            <TooltipProvider key={displayedPage} delayDuration={400}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button size='icon' className='group' variant='ghost' onClick={handleJumpPreviousPage}>
                    <MoreHorizontal className='block group-hover:hidden' />
                    <ChevronsLeft className='hidden group-hover:block' />
                  </Button>
                </TooltipTrigger>

                <TooltipContent>
                  {jumpedPageCount}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )
        }

        if (displayedPage === Infinity) {
          return (
            <TooltipProvider key={displayedPage} delayDuration={400}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button key={page} size='icon' className='group' variant='ghost' onClick={handleJumpNextPage}>
                    <MoreHorizontal className='block group-hover:hidden' />
                    <ChevronsRight className='hidden group-hover:block' />
                  </Button>
                </TooltipTrigger>

                <TooltipContent>
                  {jumpedPageCount}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )
        }

        return (
          <Button
            size='icon'
            key={displayedPage}
            variant={displayedPage === page ? 'default' : 'ghost'}
            onClick={() => onChangePage(displayedPage)}
          >
            {displayedPage}
          </Button>
        )
      })}

      <Button variant='ghost' size={isMobile ? 'icon' : 'default'} disabled={!isHasNextPage} onClick={onGoToNextPage}>
        <ChevronRight />
      </Button>
    </div>
  )
}

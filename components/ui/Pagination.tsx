'use client'

interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  const pages = []
  const maxVisible = 7

  let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2))
  let endPage = Math.min(totalPages, startPage + maxVisible - 1)

  if (endPage - startPage < maxVisible - 1) {
    startPage = Math.max(1, endPage - maxVisible + 1)
  }

  for (let i = startPage; i <= endPage; i++) {
    pages.push(i)
  }

  return (
    <div className="flex items-center justify-center gap-1.5 sm:gap-2 mt-6 sm:mt-8 flex-wrap">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={`px-3 sm:px-4 md:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl font-medium text-xs sm:text-sm md:text-base transition-all duration-200 shadow-sm active:scale-95 touch-manipulation ${
          currentPage === 1
            ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
            : 'bg-gray-800 hover:bg-gray-700 text-gray-300 border-2 border-gray-700 hover:border-indigo-500 hover:shadow-md'
        }`}
      >
        Prev
      </button>

      {startPage > 1 && (
        <>
          <button
            onClick={() => onPageChange(1)}
            className="px-2.5 sm:px-3 md:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl font-medium text-xs sm:text-sm md:text-base bg-gray-800 hover:bg-gray-700 text-gray-300 border-2 border-gray-700 hover:border-indigo-500 transition-all duration-200 shadow-sm hover:shadow-md active:scale-95 touch-manipulation"
          >
            1
          </button>
          {startPage > 2 && <span className="text-gray-400 px-1 sm:px-2 text-xs sm:text-sm">...</span>}
        </>
      )}

      {pages.map(page => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          className={`px-2.5 sm:px-3 md:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl font-medium text-xs sm:text-sm md:text-base transition-all duration-200 shadow-sm active:scale-95 touch-manipulation ${
            currentPage === page
              ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg'
              : 'bg-gray-800 hover:bg-gray-700 text-gray-300 border-2 border-gray-700 hover:border-indigo-500 hover:shadow-md'
          }`}
        >
          {page}
        </button>
      ))}

      {endPage < totalPages && (
        <>
          {endPage < totalPages - 1 && <span className="text-gray-400 px-1 sm:px-2 text-xs sm:text-sm">...</span>}
          <button
            onClick={() => onPageChange(totalPages)}
            className="px-2.5 sm:px-3 md:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl font-medium text-xs sm:text-sm md:text-base bg-gray-800 hover:bg-gray-700 text-gray-300 border-2 border-gray-700 hover:border-indigo-500 transition-all duration-200 shadow-sm hover:shadow-md active:scale-95 touch-manipulation"
          >
            {totalPages}
          </button>
        </>
      )}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={`px-3 sm:px-4 md:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl font-medium text-xs sm:text-sm md:text-base transition-all duration-200 shadow-sm active:scale-95 touch-manipulation ${
          currentPage === totalPages
            ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
            : 'bg-gray-800 hover:bg-gray-700 text-gray-300 border-2 border-gray-700 hover:border-indigo-500 hover:shadow-md'
        }`}
      >
        Next
      </button>
    </div>
  )
}


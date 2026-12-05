export default function Pagination({

  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  pageSize,

}) {

  if (totalPages <= 1) {

    return null;

  }

  const isFirst = currentPage === 1;
  const isLast = currentPage === totalPages;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  function goPrevious() {

    if (!isFirst) onPageChange(currentPage - 1);

  }

  function goNext() {

    if (!isLast) onPageChange(currentPage + 1);

  }

  let summary = null;
  if (totalItems !== undefined && pageSize !== undefined) {

    const start = (currentPage - 1) * pageSize + 1;
    const end = Math.min(currentPage * pageSize, totalItems);
    summary = `Showing ${start}–${end} of ${totalItems}`;

  }

  return (

<nav aria-label="Pagination" className="flex flex-row items-center justify-between">

      {summary && (

        <p className="hidden font-mono text-muted text-[12px] lg:block">{summary}</p>

      )}

      <div className="flex w-full flex-row items-center justify-between lg:hidden">
        <button
          type="button"
          onClick={goPrevious}
          disabled={isFirst}
          aria-label="Previous page"
          className="flex size-11 items-center justify-center rounded-control bg-surface-1 text-lg disabled:text-muted disabled:opacity-50"
        >
          ‹
        </button>

        <p className="font-mono text-muted text-[12px]">
          Page <span className="text-fg">{currentPage}</span> of {totalPages}
        </p>

        <button
          type="button"
          onClick={goNext}
          disabled={isLast}
          aria-label="Next page"
          className="flex size-11 items-center justify-center rounded-control border-2 border-accent bg-surface-1 text-lg shadow-glow disabled:border-transparent disabled:text-muted disabled:opacity-50 disabled:shadow-none"
        >
          ›
        </button>
      </div>

      <div className="hidden flex-row items-center gap-2 lg:flex">
        <button
          type="button"
          onClick={goPrevious}
          disabled={isFirst}
          aria-label="Previous page"
          className="flex size-10 items-center justify-center rounded-control bg-surface-1 text-lg disabled:text-muted disabled:opacity-50"
        >
          ‹
        </button>

        {pages.map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}

            aria-current={page === currentPage ? "page" : undefined}
            aria-label={`Page ${page}`}
            className={
              page === currentPage
                ? "flex size-10 items-center justify-center rounded-control border-2 border-accent bg-surface-1 text-sm font-semibold shadow-glow"
                : "flex size-10 items-center justify-center rounded-control bg-surface-2 text-sm font-semibold"
            }
          >
            {page}
          </button>
        ))}

        <button
          type="button"
          onClick={goNext}
          disabled={isLast}
          aria-label="Next page"
          className="flex size-10 items-center justify-center rounded-control bg-surface-2 text-lg disabled:text-muted disabled:opacity-50"
        >
          ›
        </button>
      </div>

    </nav>
    
  );
}
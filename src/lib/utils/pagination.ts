export function getDisplayedPages(page: number, pageCount: number, neighborPageCount = 1) {
  const result: number[] = [];

  if (pageCount <= 3 + neighborPageCount * 2) {
    if (pageCount === 0) {
      result.push(1);
    }

    for (let i = 1; i <= pageCount; i += 1) {
      result.push(i);
    }
    return result;
  }

  let left = Math.max(1, page - neighborPageCount);
  let right = Math.min(page + neighborPageCount, pageCount);

  if (page - 1 <= neighborPageCount) {
    right = 1 + neighborPageCount * 2;
  }

  if (pageCount - page <= neighborPageCount) {
    left = pageCount - neighborPageCount * 2;
  }

  for (let i = left; i <= right; i += 1) {
    result.push(i);
  }

  if (page - 1 >= neighborPageCount * 2 && page !== 1 + 2) {
    result.unshift(-Infinity);
  }

  if (pageCount - page >= neighborPageCount * 2 && page !== pageCount - 2) {
    result.push(Infinity);
  }

  if (left !== 1) {
    result.unshift(1);
  }
  if (right !== pageCount) {
    result.push(pageCount);
  }

  return result;
}

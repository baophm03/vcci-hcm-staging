export type SearchParamValue = string | string[] | undefined;

export const readSearchParam = (value?: SearchParamValue) => (Array.isArray(value) ? value[0] : value) ?? "";

export const readPageParam = (value?: SearchParamValue) => {
  const page = Number(readSearchParam(value) || "1");
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
};

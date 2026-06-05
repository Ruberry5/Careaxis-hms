export const buildPrismaQuery = (query = {}, config = {}) => {
  const rawPage = Number(query.page) || 1;
  const rawLimit = Number(query.limit) || 10;
  const page = rawPage > 0 ? rawPage : 1;
  const limit = Math.min(Math.max(rawLimit, 1), 100);

  const sortBy = query.sortBy || "createdAt";
  const sortOrder = query.sortOrder === "asc" ? "asc" : "desc";

  const allowedSortFields = config.allowedSortFields || ["createdAt"];
  const safeSortBy = allowedSortFields.includes(sortBy) ? sortBy : allowedSortFields[0] || "createdAt";

  const orderBy = { [safeSortBy]: sortOrder };

  let where = {};
  const search = typeof query.search === "string" ? query.search.trim() : "";
  if (search && Array.isArray(config.searchFields) && config.searchFields.length > 0) {
    where = {
      OR: config.searchFields.map((field) => ({
        [field]: {
          contains: search,
          mode: "insensitive",
        },
      })),
    };
  }

  return {
    take: limit,
    skip: (page - 1) * limit,
    orderBy,
    where,
    meta: {
      page,
      limit,
    },
  };
};

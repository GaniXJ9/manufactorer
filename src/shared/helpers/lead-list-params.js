export function getLeadListParams(searchParams) {
  const requestedPage = Number(searchParams.get("page"));
  const customerId = searchParams.get("customer_id")?.trim();

  return {
    state: searchParams.get("state") === "finished" ? "finished" : "active",
    page: Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1,
    per_page: 20,
    ...(customerId ? { customer_id: customerId } : {}),
  };
}

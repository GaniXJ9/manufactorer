const emptyCategory = () => ({ leads: [], page: 0, count: 0, loading: false, initialized: false, hasMore: true, error: false });

export function createDashboardLeadsStore(fetchLeads) {
  let snapshot = { active: emptyCategory(), finished: emptyCategory() };
  const listeners = new Set();
  const requests = new Map();
  const update = (category, values) => {
    snapshot = { ...snapshot, [category]: { ...snapshot[category], ...values } };
    listeners.forEach((listener) => listener());
  };

  return {
    getSnapshot: () => snapshot,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    loadMore(category) {
      if (requests.has(category)) return requests.get(category);
      const current = snapshot[category];
      if (!current || (current.initialized && !current.hasMore)) return Promise.resolve();
      const page = current.page + 1;
      update(category, { loading: true, error: false });

      const request = Promise.resolve()
        .then(() => fetchLeads({ state: category, page, per_page: 20 }))
        .then(({ data }) => {
          if (!Array.isArray(data.results) || !Number.isFinite(Number(data.count))) {
            throw new Error("Invalid shipment list response");
          }
          const leads = new Map(current.leads.map((lead) => [String(lead.id), lead]));
          data.results.forEach((lead) => leads.set(String(lead.id), lead));
          const count = Math.max(0, Number(data.count));
          const perPage = Number(data.per_page) || 20;
          update(category, {
            leads: [...leads.values()],
            page,
            count,
            initialized: true,
            hasMore: data.results.length > 0 && page * perPage < count,
          });
        })
        .catch(() => update(category, { error: true, initialized: true }))
        .finally(() => {
          requests.delete(category);
          update(category, { loading: false });
        });
      requests.set(category, request);
      return request;
    },
  };
}


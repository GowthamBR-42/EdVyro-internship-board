(function (root) {
  'use strict';

  function normalise(text) {
    return String(text ?? '').trim().toLowerCase();
  }

  function matchesQuery(item, query) {
    const search = normalise(query);

    if (!search) return true;

    const title = normalise(item.title);
    const domain = normalise(item.domain);
    const skills = (item.skills || []).map(normalise);

    return title.includes(search) ||
           domain.includes(search) ||
           skills.some(skill => skill.includes(search));
  }

  function filterInternships(list, filters = {}) {
    const query = normalise(filters.query);
    const domain = normalise(filters.domain || 'all');
    const mode = normalise(filters.mode || 'all');

    return list.filter(item => {
      const queryMatch = matchesQuery(item, query);
      const domainMatch = domain === 'all' ||
                          normalise(item.domain) === domain;
      const modeMatch = mode === 'all' ||
                        normalise(item.mode) === mode;

      return queryMatch && domainMatch && modeMatch;
    });
  }

  function uniqueValues(list, key) {
    return [...new Set(
      list.map(item => String(item[key] ?? '').trim()).filter(Boolean)
    )].sort((a, b) => a.localeCompare(b));
  }

  function countLabel(n) {
    return `${n} internship${n === 1 ? '' : 's'}`;
  }

  const api = {
    normalise,
    matchesQuery,
    filterInternships,
    uniqueValues,
    countLabel
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.Board = api;
  }
})(this);
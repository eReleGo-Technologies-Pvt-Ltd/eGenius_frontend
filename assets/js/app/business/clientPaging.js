// Search, order and paging of a list that is loaded whole (the Blade's DataTables did this in the browser). Same shape as the API-paged lists,
// so a createDataTable `load` can return it.
const compareValues = (first, second) => (typeof first === 'number' && typeof second === 'number'
  ? first - second
  : String(first ?? '').localeCompare(String(second ?? ''), undefined, { sensitivity: 'base', numeric: true }));

//   query = { page, size, search?, sort? ("key,asc|desc") }; options.searchText(row) = the text the search looks in, options.sortValue(row, key) = the value a column is ordered by.
//   Resolves { content, totalElements, totalPages }.
export function pageOfRows(rows, { page = 0, size, search = '', sort = null }, { searchText, sortValue }) {
  const term = String(search).toLowerCase();
  const found = term ? rows.filter((row) => searchText(row).toLowerCase().includes(term)) : rows;
  let ordered = found;
  if (sort) {
    const [key, direction] = sort.split(',');
    const factor = direction === 'desc' ? -1 : 1;
    ordered = [...found].sort((first, second) => factor * compareValues(sortValue(first, key), sortValue(second, key)));
  }
  const start = page * size;
  return { content: ordered.slice(start, start + size), totalElements: ordered.length, totalPages: Math.ceil(ordered.length / size) };
}

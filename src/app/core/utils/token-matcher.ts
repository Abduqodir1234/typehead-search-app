export function tokenMatchQuery(query: string, suggestion: string): boolean {
  if (!query || !suggestion) {
    return false;
  }

  console.log(query, suggestion);
  const queryTokens = query
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 0);
  const suggestionTokens = suggestion.toLowerCase().split(/\s+/);

  return queryTokens.every((token) =>
    suggestionTokens.some((suggestionToken) => suggestionToken.includes(token)),
  );
}

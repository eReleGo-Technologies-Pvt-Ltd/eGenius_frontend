// The old forms add several rows at once, but the API creates one record per call.
// Sends the rows one after another and reports every row that failed (for example a duplicate), so nothing is silently lost.
// Result: { created, failed: [{ row, message, status }], messages: [server success text of each created row] }.
const UNAUTHORIZED_STATUS = 401;

export async function createManySequentially(createOne, valuesList) {
  const result = { created: 0, failed: [], messages: [] };
  for (const [index, values] of valuesList.entries()) {
    try {
      const { message } = (await createOne(values)) || {};
      result.created += 1;
      if (message) result.messages.push(message);
    } catch (error) {
      result.failed.push({ row: index + 1, message: error.message, status: error.status });
      if (error.status === UNAUTHORIZED_STATUS) break;   // session is gone; the guard is redirecting to login
    }
  }
  return result;
}

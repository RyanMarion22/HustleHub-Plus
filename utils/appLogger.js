// Write one JSON event per line so it can be read in Docker logs.
function logEvent(event, { level = 'info', bookingId, transactionId, statusCode } = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    event,
    bookingId,
    transactionId,
    statusCode
  };

  const line = JSON.stringify(entry);

  if (level === 'error') {
    console.error(line);
  } else {
    console.log(line);
  }
}

module.exports = { logEvent };
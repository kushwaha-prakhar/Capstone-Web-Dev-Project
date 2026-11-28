export function errorHandler(error, request, response, next) {
  console.error(error);

  if (error.name === "ValidationError") {
    const message = Object.values(error.errors)
      .map((item) => item.message)
      .join(" ");
    return response.status(400).json({ error: message });
  }

  if (error.code === 11000) {
    return response.status(409).json({ error: "A record with that value already exists" });
  }

  return response.status(error.status || 500).json({
    error: error.message || "Internal server error",
  });
}

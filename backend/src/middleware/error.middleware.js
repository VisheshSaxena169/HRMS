export function errorHandler(err, req, res, next) {
  if (err.code === "P2002") {
    return res.status(409).json({
      success: false,
      message: "A record with that unique value already exists.",
    });
  }

  if (err.code === "P2003") {
    return res.status(400).json({
      success: false,
      message: "Invalid reference ID provided.",
    });
  }

  console.error(err);
  return res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Internal server error",
  });
}
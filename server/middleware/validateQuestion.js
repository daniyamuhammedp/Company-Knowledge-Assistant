/* Validates user questions before sending them to the controller. */
export function validateQuestion(req, res, next) {
  const { question } = req.body || {};

  if (!question || typeof question !== "string" || !question.trim()) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid question."
    });
  }

  next();
}
/* Handles file uploads, PDF/TXT validation, and the 2 MB size limit. */

import multer from "multer";

// Store uploaded files temporarily in memory
const storage = multer.memoryStorage();

// Allow only PDF and TXT files
function fileFilter(req, file, callback) {
  const allowedTypes = {
    "application/pdf": ".pdf",
    "text/plain": ".txt"
  };

  const extension = file.originalname
    .toLowerCase()
    .slice(file.originalname.lastIndexOf("."));

  const expectedExtension = allowedTypes[file.mimetype];

  if (expectedExtension && extension === expectedExtension) {
    callback(null, true);
  } else {
    callback(new Error("Only PDF and TXT files are allowed"));
  }
}

// Configure Multer
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 2 * 1024 * 1024
  },
  fileFilter: fileFilter
});

export default upload;
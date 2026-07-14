import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Ensure uploads directory exists
const uploadDir = 'src/uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure Storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

// File Filter
const fileFilter = (req, file, cb) => {
  const allowedExtensions = {
    resume: ['.pdf', '.doc', '.docx'],
    logo: ['.jpg', '.jpeg', '.png'],
    avatar: ['.jpg', '.jpeg', '.png'],
  };

  const ext = path.extname(file.originalname).toLowerCase();
  
  if (file.fieldname === 'resume') {
    if (allowedExtensions.resume.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Resumes must be PDF, DOC, or DOCX formats.'), false);
    }
  } else if (file.fieldname === 'logo' || file.fieldname === 'avatar' || file.fieldname === 'image') {
    if (allowedExtensions.logo.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Images must be JPG, JPEG, or PNG formats.'), false);
    }
  } else {
    // Default fallback
    cb(null, true);
  }
};

// Upload Limits
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 1024 * 1024 * 5, // 5MB limit
  },
});

export default upload;

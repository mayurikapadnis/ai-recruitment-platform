import fs from 'fs';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';

export const uploadToCloudinary = async (filePath, folder = 'recruitment_platform') => {
  if (!filePath) return null;

  try {
    if (isCloudinaryConfigured) {
      // Upload to Cloudinary
      const response = await cloudinary.uploader.upload(filePath, {
        folder: folder,
        resource_type: 'auto', // Auto-detect file type (PDF, image, doc)
      });

      // Remove the file locally after upload
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      return {
        url: response.secure_url,
        publicId: response.public_id,
      };
    } else {
      // Local storage fallback: convert absolute path to relative public path
      // e.g. src/uploads/filename.pdf -> /uploads/filename.pdf
      const relativePath = filePath.replace(/\\/g, '/'); // normalize Windows slashes
      const cleanPath = relativePath.startsWith('src/') ? relativePath.replace('src/', '/') : '/' + relativePath;
      
      console.log(`Cloudinary fallback: stored file locally at ${cleanPath}`);
      return {
        url: cleanPath, // Serve via express static assets
        publicId: 'local-' + Date.now(),
      };
    }
  } catch (error) {
    console.error('File Upload Service Error:', error.message);
    // Cleanup local file on failure
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (err) {
        console.error('Failed to delete temp file:', err.message);
      }
    }
    throw new Error(`File upload failed: ${error.message}`);
  }
};

export const deleteFromCloudinary = async (publicId) => {
  if (!publicId || publicId.startsWith('local-')) return true;

  try {
    if (isCloudinaryConfigured) {
      await cloudinary.uploader.destroy(publicId);
      return true;
    }
    return true;
  } catch (error) {
    console.error('File Deletion Service Error:', error.message);
    return false;
  }
};

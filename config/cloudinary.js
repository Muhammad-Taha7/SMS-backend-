import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';
import dotenv from 'dotenv';
dotenv.config();

// Cloudinary config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Create storage engine for generic uploads
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    let folderName = 'student-management';
    if (file.fieldname === 'profilePicture' || file.fieldname === 'studentImage' || file.fieldname === 'guardianImage' || file.fieldname === 'staffImage') {
      folderName += '/profiles';
    } else if (file.fieldname === 'cv') {
      folderName += '/cv';
    } else if (file.fieldname === 'slipImage') {
      folderName += '/slips';
    } else {
      folderName += '/others';
    }
    
    return {
      folder: folderName,
      public_id: `${Date.now()}-${file.originalname.split('.')[0]}`,
      resource_type: 'auto', 
    };
  },
});

export const uploadCloudinary = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }
});

export const deleteCloudinaryFile = async (fileUrl) => {
  if (!fileUrl) return;
  try {
    // Extract public_id from url
    // Example: https://res.cloudinary.com/demo/image/upload/v1573030388/student-management/profiles/1782551955691-170247985.jpg
    const parts = fileUrl.split('/');
    const folderPath = parts.slice(parts.indexOf('student-management')).join('/');
    const publicId = folderPath.split('.')[0]; 
    if (publicId) {
      await cloudinary.uploader.destroy(publicId);
    }
  } catch (error) {
    console.error("Cloudinary delete error:", error);
  }
};

import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

// Video storage for SOS and Issues
export const videoStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "sos_videos",
    resource_type: "video",
    allowed_formats: ["mp4", "mov", "mkv", "webm"],
  } as any,
});

// General file storage for Images/Docs (Medical Aid, Reports)
export const fileStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "unified_uploads",
    resource_type: "auto", // Automatically detect image or raw (pdf)
    allowed_formats: ["jpg", "jpeg", "png", "pdf"],
  } as any,
});

export { cloudinary };

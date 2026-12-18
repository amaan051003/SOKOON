import ImageKit, { toFile } from "@imagekit/nodejs";
import path from "node:path";

// Initialize ImageKit only when needed
let imagekitClient;

const getImageKit = () => {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY || process.env.IMAGEKIT;

  if (!privateKey) {
    throw new Error(
      "IMAGEKIT_PRIVATE_KEY is missing from environment variables.",
    );
  }

  if (!imagekitClient) {
    imagekitClient = new ImageKit({
      privateKey,
    });
  }

  return imagekitClient;
};

// Generate a safe, unique filename
const generateFileName = (originalName = "music") => {
  const extension = path.extname(originalName).toLowerCase();

  const baseName =
    path
      .basename(originalName, extension)
      .normalize("NFKD")
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "music";

  return `${Date.now()}-${baseName}${extension}`;
};

// Upload music file
export const uploadFile = async (file) => {
  try {
    if (!file || !Buffer.isBuffer(file.buffer) || file.buffer.length === 0) {
      throw new Error("Invalid or empty file buffer.");
    }

    if (!file.mimetype?.startsWith("audio/")) {
      throw new Error("Only audio files are allowed.");
    }

    const fileName = generateFileName(file.originalname);

    console.log("[Storage] Upload started:", {
      fileName,
      mimeType: file.mimetype,
      size: file.size,
    });

    const fileObject = await toFile(file.buffer, fileName);

    const result = await getImageKit().files.upload({
      file: fileObject,
      fileName,
      folder: "/MusicPlayer",
    });

    if (!result?.url || !result?.fileId) {
      throw new Error("Invalid response received from ImageKit.");
    }

    console.log("[Storage] Upload successful:", {
      fileId: result.fileId,
      url: result.url,
    });

    return {
      url: result.url,
      fileId: result.fileId,
      name: result.name || fileName,
      fileType: result.fileType || file.mimetype,
      size: result.size || file.size,
    };
  } catch (error) {
    console.error("[Storage] Upload failed:", error);
    throw error;
  }
};

// Delete uploaded file from ImageKit
export const deleteFile = async (fileId) => {
  try {
    if (!fileId) {
      throw new Error("ImageKit file ID is required.");
    }

    await getImageKit().files.delete(fileId);

    console.log("[Storage] File deleted:", fileId);

    return true;
  } catch (error) {
    console.error("[Storage] File deletion failed:", error);
    throw error;
  }
};

export default uploadFile;

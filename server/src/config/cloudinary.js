import 'dotenv/config';
import { AppError } from '../utils/errors.js';

export function getStorageProvider() {
  const provider = process.env.STORAGE_PROVIDER?.trim() || 'local';
  if (provider !== 'local' && provider !== 'cloudinary') {
    throw new AppError('Invalid image storage provider.', 500, 'IMAGE_STORAGE_CONFIGURATION_ERROR');
  }
  return provider;
}

export async function getCloudinaryClient() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloudName || !/^[a-z0-9_-]+$/i.test(cloudName) || !apiKey || !apiSecret) {
    throw new AppError('Cloudinary storage configuration is incomplete or invalid.', 500, 'IMAGE_STORAGE_CONFIGURATION_ERROR');
  }

  const { v2 } = await import('cloudinary');
  const options = { cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true };
  return { uploader: v2.uploader, options };
}

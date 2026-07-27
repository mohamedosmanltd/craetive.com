export const compressImage = async (file: File, maxSizeMB: number = 1): Promise<File> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;

      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        const maxDimension = 1920;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = (height / width) * maxDimension;
            width = maxDimension;
          } else {
            width = (width / height) * maxDimension;
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.9;
        const compress = () => {
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error('Failed to compress image'));
                return;
              }

              const sizeMB = blob.size / (1024 * 1024);

              if (sizeMB > maxSizeMB && quality > 0.1) {
                quality -= 0.1;
                compress();
              } else {
                const compressedFile = new File([blob], file.name, {
                  type: 'image/jpeg',
                  lastModified: Date.now(),
                });
                resolve(compressedFile);
              }
            },
            'image/jpeg',
            quality
          );
        };

        compress();
      };

      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
  });
};

export const compressVideo = async (file: File, maxSizeMB: number = 10): Promise<File> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      reject(new Error('Failed to get canvas context'));
      return;
    }

    const url = URL.createObjectURL(file);
    video.src = url;
    video.muted = true;
    video.playsInline = true;

    video.onloadedmetadata = () => {
      const targetWidth = 1280;
      const targetHeight = 720;

      if (video.videoWidth <= targetWidth && video.videoHeight <= targetHeight) {
        URL.revokeObjectURL(url);
        resolve(file);
        return;
      }

      const originalWidth = video.videoWidth;
      const originalHeight = video.videoHeight;
      const aspectRatio = originalWidth / originalHeight;

      let newWidth = targetWidth;
      let newHeight = targetHeight;

      if (aspectRatio > targetWidth / targetHeight) {
        newHeight = Math.round(newWidth / aspectRatio);
      } else {
        newWidth = Math.round(newHeight * aspectRatio);
      }

      canvas.width = newWidth;
      canvas.height = newHeight;

      video.currentTime = 0;

      video.onseeked = () => {
        ctx.drawImage(video, 0, 0, newWidth, newHeight);

        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(url);

            if (!blob) {
              resolve(file);
              return;
            }

            const thumbFile = new File([blob], `${file.name}_thumb.jpg`, {
              type: 'image/jpeg',
              lastModified: Date.now(),
            });

            resolve(file);
          },
          'image/jpeg',
          0.8
        );
      };
    };

    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load video'));
    };
  });
};

export const getVideoDuration = (file: File): Promise<number> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';

    const url = URL.createObjectURL(file);
    video.src = url;

    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(video.duration);
    };

    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load video metadata'));
    };
  });
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

export const validateVideoFile = (file: File): { valid: boolean; error?: string } => {
  const maxSize = 100 * 1024 * 1024;
  const allowedTypes = ['video/mp4', 'video/webm', 'video/quicktime'];

  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'Only MP4, WebM, and MOV video formats are supported' };
  }

  if (file.size > maxSize) {
    return { valid: false, error: 'Video size must be less than 100MB' };
  }

  return { valid: true };
};

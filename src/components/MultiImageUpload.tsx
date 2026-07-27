import React, { useState, useRef, useMemo } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface MultiImageUploadProps {
  value?: string[];
  onChange: (urls: string[]) => void;
  label?: string;
  maxImages?: number;
  accept?: string;
  maxSizeMB?: number;
}

export default function MultiImageUpload({
  value = [],
  onChange,
  label = 'Upload Images',
  maxImages = 10,
  accept = 'image/jpeg,image/png,image/jpg',
  maxSizeMB = 5
}: MultiImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputId = useMemo(() => `multi-file-upload-${Math.random().toString(36).substring(7)}`, []);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (value.length + files.length > maxImages) {
      const errorMsg = `Maximum ${maxImages} images allowed`;
      setError(errorMsg);
      alert(errorMsg);
      return;
    }

    setError('');

    try {
      setUploading(true);
      const uploadedUrls: string[] = [];

      const adminSession = localStorage.getItem('admin_session');
      const adminUser = localStorage.getItem('admin_user');

      if (!adminSession || !adminUser) {
        throw new Error('Not authenticated as admin');
      }

      const session = JSON.parse(adminSession);
      const user = JSON.parse(adminUser);

      for (const file of files) {
        const fileExtension = file.name.split('.').pop()?.toLowerCase();
        if (!['jpg', 'jpeg', 'png'].includes(fileExtension || '')) {
          const errorMsg = 'Only JPEG and PNG images are allowed';
          setError(errorMsg);
          alert(errorMsg);
          continue;
        }

        const fileSizeMB = file.size / (1024 * 1024);
        if (fileSizeMB > maxSizeMB) {
          const errorMsg = `File ${file.name} is larger than ${maxSizeMB}MB`;
          setError(errorMsg);
          alert(errorMsg);
          continue;
        }

        const formData = new FormData();
        formData.append('file', file);
        formData.append('bucket', 'property-images');

        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

        const response = await fetch(`${supabaseUrl}/functions/v1/upload-image`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${supabaseAnonKey}`,
            'X-Admin-Token': session.token,
            'X-Admin-User-Id': user.id,
          },
          body: formData,
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.error || 'Failed to upload image');
        }

        uploadedUrls.push(result.url);
      }

      if (uploadedUrls.length > 0) {
        onChange([...value, ...uploadedUrls]);
        alert(`Successfully uploaded ${uploadedUrls.length} image(s)`);
      }
    } catch (err: any) {
      console.error('Upload error:', err);
      const errorMsg = err.message || 'Failed to upload images';
      setError(errorMsg);
      alert(`Upload Error: ${errorMsg}`);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemove = async (index: number) => {
    const imageUrl = value[index];

    if (imageUrl && imageUrl.includes('supabase')) {
      try {
        const path = imageUrl.split('/property-images/')[1];
        if (path) {
          await supabase.storage.from('property-images').remove([path]);
        }
      } catch (err) {
        console.error('Error removing image:', err);
      }
    }

    const newUrls = value.filter((_, i) => i !== index);
    onChange(newUrls);
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}

      <div className="grid grid-cols-4 gap-4">
        {value.map((url, index) => (
          <div key={index} className="relative group">
            <img
              src={url}
              alt={`Image ${index + 1}`}
              className="w-full h-24 object-cover rounded-lg border-2 border-gray-300"
            />
            <button
              type="button"
              onClick={() => handleRemove(index)}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              disabled={uploading}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}

        {value.length < maxImages && (
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept={accept}
              onChange={handleFileSelect}
              multiple
              className="hidden"
              id={inputId}
            />
            <label
              htmlFor={inputId}
              className="w-full h-24 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
            >
              {uploading ? (
                <span className="text-sm text-gray-600">Uploading...</span>
              ) : (
                <>
                  <Upload className="w-6 h-6 text-gray-400 mb-1" />
                  <span className="text-xs text-gray-600">Add Images</span>
                </>
              )}
            </label>
          </div>
        )}
      </div>

      <p className="text-xs text-gray-500">
        JPEG or PNG only. Max {maxImages} images. Max size: {maxSizeMB}MB each
      </p>

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}

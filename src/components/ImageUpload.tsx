import React, { useState, useRef, useMemo } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { compressImage } from '../utils/mediaCompression';

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  accept?: string;
  maxSizeMB?: number;
}

export default function ImageUpload({
  value,
  onChange,
  label = 'Upload Image',
  accept = 'image/jpeg,image/png,image/jpg',
  maxSizeMB = 5
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string>('');
  const [preview, setPreview] = useState<string>(value || '');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputId = useMemo(() => `file-upload-${Math.random().toString(36).substring(7)}`, []);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');

    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    if (!['jpg', 'jpeg', 'png'].includes(fileExtension || '')) {
      setError('Only JPEG and PNG images are allowed');
      return;
    }

    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > maxSizeMB) {
      setError(`File size must be less than ${maxSizeMB}MB`);
      return;
    }

    try {
      setUploading(true);

      const compressedFile = await compressImage(file, 1);
      console.log('Image compressed successfully');

      const adminSession = localStorage.getItem('admin_session');
      const adminUser = localStorage.getItem('admin_user');

      console.log('Admin session check:', {
        hasSession: !!adminSession,
        hasUser: !!adminUser
      });

      if (!adminSession || !adminUser) {
        throw new Error('Not authenticated as admin');
      }

      const session = JSON.parse(adminSession);
      const user = JSON.parse(adminUser);

      const formData = new FormData();
      formData.append('file', compressedFile);
      formData.append('bucket', 'property-images');

      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      console.log('Uploading to:', `${supabaseUrl}/functions/v1/upload-image`);

      const response = await fetch(`${supabaseUrl}/functions/v1/upload-image`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'X-Admin-Token': session.token,
          'X-Admin-User-Id': user.id,
        },
        body: formData,
      });

      console.log('Upload response status:', response.status);

      const result = await response.json();
      console.log('Upload result:', result);

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Upload failed');
      }

      setPreview(result.url);
      onChange(result.url);
      console.log('Image uploaded successfully:', result.url);
    } catch (err: any) {
      console.error('Upload error:', err);
      setError(err.message || 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    if (preview && preview.includes('supabase')) {
      try {
        const path = preview.split('/property-images/')[1];
        if (path) {
          await supabase.storage.from('property-images').remove([path]);
        }
      } catch (err) {
        console.error('Error removing image:', err);
      }
    }

    setPreview('');
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}

      <div className="flex items-start gap-4">
        {preview ? (
          <div className="relative group">
            <img
              src={preview}
              alt="Preview"
              className="w-32 h-32 object-cover rounded-lg border-2 border-gray-300"
            />
            <button
              type="button"
              onClick={handleRemove}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              disabled={uploading}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50">
            <ImageIcon className="w-8 h-8 text-gray-400" />
          </div>
        )}

        <div className="flex-1">
          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            onChange={handleFileSelect}
            className="hidden"
            id={inputId}
          />
          <label
            htmlFor={inputId}
            className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Upload className="w-4 h-4" />
            {uploading ? 'Uploading...' : preview ? 'Change Image' : 'Choose Image'}
          </label>

          <p className="mt-2 text-xs text-gray-500">
            JPEG or PNG only. Max size: {maxSizeMB}MB
          </p>

          {error && (
            <p className="mt-2 text-sm text-red-600">{error}</p>
          )}
        </div>
      </div>
    </div>
  );
}

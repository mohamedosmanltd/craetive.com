import { useState } from 'react';
import { Upload, Video, X, Loader, CheckCircle, AlertCircle, Plus } from 'lucide-react';
import { compressVideo, validateVideoFile, formatFileSize, getVideoDuration } from '../utils/mediaCompression';
import { supabase } from '../lib/supabase';

interface MultiVideoUploadProps {
  value: string[];
  onChange: (urls: string[]) => void;
  label?: string;
  maxVideos?: number;
}

export const MultiVideoUpload = ({ value = [], onChange, label = 'Videos', maxVideos = 5 }: MultiVideoUploadProps) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (value.length + files.length > maxVideos) {
      setError(`Maximum ${maxVideos} videos allowed`);
      return;
    }

    setError('');
    setUploading(true);

    const uploadedUrls: string[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setProgress(Math.round(((i + 0.3) / files.length) * 100));

        const validation = validateVideoFile(file);
        if (!validation.valid) {
          throw new Error(validation.error || 'Invalid video file');
        }

        const compressedFile = await compressVideo(file);
        setProgress(Math.round(((i + 0.7) / files.length) * 100));

        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
        const filePath = `videos/${fileName}`;

        const { data, error: uploadError } = await supabase.storage
          .from('media')
          .upload(filePath, compressedFile, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage.from('media').getPublicUrl(data.path);
        uploadedUrls.push(urlData.publicUrl);

        setProgress(Math.round(((i + 1) / files.length) * 100));
      }

      onChange([...value, ...uploadedUrls]);
    } catch (err: any) {
      console.error('Error uploading videos:', err);
      setError(err.message || 'Failed to upload videos');
    } finally {
      setUploading(false);
      setProgress(0);
      e.target.value = '';
    }
  };

  const handleRemove = async (index: number) => {
    const urlToRemove = value[index];

    try {
      const path = urlToRemove.split('/media/')[1];
      if (path) {
        await supabase.storage.from('media').remove([path]);
      }
    } catch (err) {
      console.error('Error removing video:', err);
    }

    const newUrls = [...value];
    newUrls.splice(index, 1);
    onChange(newUrls);
  };

  return (
    <div className="space-y-4">
      <label className="block text-sm font-semibold text-gray-700">
        {label} {value.length > 0 && `(${value.length}/${maxVideos})`}
      </label>

      {value.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {value.map((url, index) => (
            <div key={index} className="border-2 border-green-500 rounded-xl overflow-hidden">
              <video
                src={url}
                controls
                className="w-full h-48 bg-black object-contain"
                preload="metadata"
              />
              <div className="p-3 bg-gradient-to-r from-green-50 to-green-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle className="text-green-600" size={20} />
                  <span className="text-sm font-bold text-gray-900">Video {index + 1}</span>
                </div>
                <button
                  onClick={() => handleRemove(index)}
                  className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                  title="Remove video"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {uploading && (
        <div className="border-2 border-blue-500 rounded-xl p-8 text-center">
          <Loader className="mx-auto text-blue-600 mb-3 animate-spin" size={48} />
          <p className="text-gray-700 font-medium mb-4">Uploading videos...</p>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 to-blue-600 h-full transition-all duration-300 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-sm text-gray-600 mt-2">{progress}%</p>
        </div>
      )}

      {value.length < maxVideos && !uploading && (
        <div className="relative">
          <input
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            onChange={handleFileSelect}
            multiple
            className="hidden"
            id="multi-video-upload"
          />
          <label
            htmlFor="multi-video-upload"
            className="flex items-center justify-center gap-3 border-2 border-dashed border-gray-300 rounded-xl p-6 cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all"
          >
            <Plus className="text-gray-400" size={32} />
            <div className="text-center">
              <p className="text-gray-600 font-medium">Add Videos (Optional)</p>
              <p className="text-sm text-gray-500">MP4, WebM, or MOV (max 100MB each)</p>
            </div>
          </label>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
          <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}
    </div>
  );
};

import { useState, useRef } from 'react';
import { Upload, Video, X, Loader, CheckCircle, AlertCircle } from 'lucide-react';
import { compressVideo, validateVideoFile, formatFileSize, getVideoDuration } from '../utils/mediaCompression';
import { supabase } from '../lib/supabase';

interface VideoUploadProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}

export const VideoUpload = ({ value, onChange, label = 'Video' }: VideoUploadProps) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [videoInfo, setVideoInfo] = useState<{ size: string; duration: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setProgress(0);

    const validation = validateVideoFile(file);
    if (!validation.valid) {
      setError(validation.error || 'Invalid video file');
      return;
    }

    try {
      setUploading(true);
      setProgress(10);

      const duration = await getVideoDuration(file);
      const durationMin = Math.floor(duration / 60);
      const durationSec = Math.floor(duration % 60);

      setVideoInfo({
        size: formatFileSize(file.size),
        duration: `${durationMin}:${durationSec.toString().padStart(2, '0')}`,
      });

      setProgress(30);

      const compressedFile = await compressVideo(file);
      setProgress(50);

      const adminSession = localStorage.getItem('admin_session');
      const adminUser = localStorage.getItem('admin_user');

      if (!adminSession || !adminUser) {
        throw new Error('Not authenticated as admin');
      }

      const session = JSON.parse(adminSession);
      const user = JSON.parse(adminUser);

      setProgress(60);

      const formData = new FormData();
      formData.append('file', compressedFile);
      formData.append('bucket', 'media');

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

      setProgress(80);

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Upload failed');
      }

      setProgress(100);
      onChange(result.url);
    } catch (err: any) {
      console.error('Error uploading video:', err);
      setError(err.message || 'Failed to upload video');
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    if (value) {
      try {
        const path = value.split('/media/')[1];
        if (path) {
          await supabase.storage.from('media').remove([path]);
        }
      } catch (err) {
        console.error('Error removing video:', err);
      }
    }
    onChange('');
    setVideoInfo(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <label className="block text-sm font-semibold text-gray-700">{label}</label>

      {!value && !uploading && (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all"
        >
          <Video className="mx-auto text-gray-400 mb-3" size={48} />
          <p className="text-gray-600 font-medium mb-2">Click to upload video</p>
          <p className="text-sm text-gray-500">MP4, WebM, or MOV (max 100MB)</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      )}

      {uploading && (
        <div className="border-2 border-blue-500 rounded-xl p-8 text-center">
          <Loader className="mx-auto text-blue-600 mb-3 animate-spin" size={48} />
          <p className="text-gray-700 font-medium mb-4">Uploading video...</p>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 to-blue-600 h-full transition-all duration-300 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-sm text-gray-600 mt-2">{progress}%</p>
        </div>
      )}

      {value && !uploading && (
        <div className="border-2 border-green-500 rounded-xl overflow-hidden">
          <video
            src={value}
            controls
            className="w-full max-h-80 bg-black"
            preload="metadata"
          />
          <div className="p-4 bg-gradient-to-r from-green-50 to-green-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle className="text-green-600" size={24} />
                <div>
                  <p className="text-sm font-bold text-gray-900">Video uploaded successfully</p>
                  {videoInfo && (
                    <p className="text-xs text-gray-600">
                      Size: {videoInfo.size} • Duration: {videoInfo.duration}
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={handleRemove}
                className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                title="Remove video"
              >
                <X size={20} />
              </button>
            </div>
          </div>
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

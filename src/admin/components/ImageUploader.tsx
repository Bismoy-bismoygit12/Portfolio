import React, { useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { uploadAdminImage } from '../services/cmsApi';

interface ImageUploaderProps {
  label: string;
  folder: 'profile' | 'projects' | 'other';
  value: string;
  onChange: (nextUrl: string) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  label,
  folder,
  value,
  onChange,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const url = await uploadAdminImage(file, folder);
      onChange(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[0.625rem] uppercase tracking-[0.2em] text-neutral-400">
          {label}
        </span>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-1 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-red-300 hover:text-red-200"
          >
            <X className="h-3 w-3" />
            <span>Remove</span>
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3 bg-[#101214] border border-white/15">
        {value ? (
          <img
            src={value}
            alt="Preview"
            referrerPolicy="no-referrer"
            className="h-16 w-24 object-cover border border-white/15 shrink-0"
          />
        ) : (
          <div className="h-16 w-24 flex items-center justify-center border border-dashed border-white/15 font-mono text-[0.625rem] text-neutral-500 shrink-0">
            NO IMAGE
          </div>
        )}

        <div className="w-full flex-1 min-w-0 space-y-1.5">
          <div className="font-mono text-[0.6875rem] text-neutral-300 truncate">
            {value || 'Default schematic wireframe active'}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[0.625rem] uppercase tracking-[0.14em] bg-white/10 text-white hover:bg-white/15 disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5 text-[#E0983F]" />
              <span>{uploading ? 'UPLOADING...' : value ? 'REPLACE IMAGE' : 'UPLOAD IMAGE'}</span>
            </button>
            <span className="font-mono text-[0.625rem] text-neutral-500">
              PNG/JPG/WEBP · max 3 MB
            </span>
          </div>
        </div>
      </div>

      {error && <p className="text-xs text-red-300">{error}</p>}
    </div>
  );
};

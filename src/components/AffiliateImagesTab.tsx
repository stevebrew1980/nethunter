import React, { useRef, useState } from 'react';
import {
  Check,
  Copy,
  FolderOpen,
  ImagePlus,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  formatFileSize,
  type LocalAffiliateImage,
} from '../engine/affiliateImages';
import {
  deleteLocalAffiliateImage,
  uploadAffiliateImage,
} from '../services/affiliateImageService';

interface AffiliateImagesTabProps {
  folder: string;
  images: LocalAffiliateImage[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onImagesChanged: (next: LocalAffiliateImage[]) => void;
  onUseInProduct: (imageUrl: string) => void;
  onStatus: (msg: { kind: 'ok' | 'err'; text: string } | null) => void;
}

export const AffiliateImagesTab: React.FC<AffiliateImagesTabProps> = ({
  folder,
  images,
  loading,
  onRefresh,
  onImagesChanged,
  onUseInProduct,
  onStatus,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deletingName, setDeletingName] = useState<string | null>(null);
  const [copiedName, setCopiedName] = useState<string | null>(null);

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    onStatus(null);
    setUploading(true);
    const uploaded: LocalAffiliateImage[] = [];
    const errors: string[] = [];

    for (const file of files) {
      try {
        const saved = await uploadAffiliateImage(file);
        uploaded.push(saved);
      } catch (err) {
        errors.push(
          `${file.name}: ${err instanceof Error ? err.message : 'Upload failed.'}`
        );
      }
    }

    setUploading(false);

    if (uploaded.length > 0) {
      const existingNames = new Set(uploaded.map((u) => u.filename));
      onImagesChanged([...uploaded, ...images.filter((i) => !existingNames.has(i.filename))]);
    }

    if (errors.length > 0 && uploaded.length > 0) {
      onStatus({
        kind: 'err',
        text: `Uploaded ${uploaded.length} image(s). Failed: ${errors.join(' · ')}`,
      });
    } else if (errors.length > 0) {
      onStatus({ kind: 'err', text: errors.join(' · ') });
    } else if (uploaded.length > 0) {
      onStatus({
        kind: 'ok',
        text:
          uploaded.length === 1
            ? `Saved "${uploaded[0].filename}" to ${folder}/.`
            : `Saved ${uploaded.length} images to ${folder}/.`,
      });
    }
  };

  const handleDelete = async (img: LocalAffiliateImage) => {
    onStatus(null);
    setDeletingName(img.filename);
    try {
      await deleteLocalAffiliateImage(img.filename);
      onImagesChanged(images.filter((item) => item.filename !== img.filename));
      onStatus({ kind: 'ok', text: `Deleted "${img.filename}".` });
    } catch (err) {
      onStatus({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Could not delete image.',
      });
    } finally {
      setDeletingName(null);
    }
  };

  const handleCopyPath = async (img: LocalAffiliateImage) => {
    try {
      await navigator.clipboard.writeText(img.url);
      setCopiedName(img.filename);
      window.setTimeout(() => setCopiedName((prev) => (prev === img.filename ? null : prev)), 1600);
    } catch {
      onStatus({ kind: 'err', text: `Path: ${img.url}` });
    }
  };

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        multiple
        onChange={handleFilesSelected}
        className="hidden"
        aria-label="Upload affiliate product images"
      />

      <div className="p-3.5 rounded-lg bg-[#0d161d] border border-[#1f323d] flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#e6f5ef]">
            <FolderOpen className="w-4 h-4 text-[#34f5a8] shrink-0" aria-hidden="true" />
            <span>Local Affiliate Image Folder</span>
            <code className="px-1.5 py-0.5 rounded bg-[#080e12] border border-[#223642] text-[10px] font-mono-term text-[#4cd8ff]">
              {folder}/
            </code>
          </div>
          <p className="text-[11px] text-[#8ea6a0]">
            Upload PNG, JPEG, WebP, or GIF images (up to 5 MB each) from your computer to use on affiliate product cards.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onRefresh()}
            disabled={loading}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#26404d] bg-[#0a1217] text-[11px] text-[#9fb8b1] hover:text-[#e6f5ef] disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw
              className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#34f5a8] hover:bg-[#5df7ba] disabled:opacity-60 text-[#070b0e] text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{uploading ? 'Uploading…' : 'Upload Images'}</span>
          </button>
        </div>
      </div>

      {loading && images.length === 0 ? (
        <div className="p-8 rounded-lg bg-[#0c1318] border border-[#1f313b] text-center text-xs text-[#8ea6a0]">
          Loading local images…
        </div>
      ) : images.length === 0 ? (
        <div className="p-8 rounded-lg bg-[#0c1318] border border-dashed border-[#243a45] flex flex-col items-center text-center gap-3">
          <div className="w-11 h-11 rounded-full bg-[#10211c] border border-[#235240] flex items-center justify-center">
            <ImagePlus className="w-5 h-5 text-[#34f5a8]" aria-hidden="true" />
          </div>
          <div className="space-y-1 max-w-sm">
            <p className="text-xs font-semibold text-[#e6f5ef]">No local images uploaded yet</p>
            <p className="text-[11px] text-[#8ea6a0] leading-relaxed">
              Click below to browse your computer and add product photos directly to{' '}
              <code className="text-[#4cd8ff]">{folder}/</code>.
            </p>
          </div>
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#132924] border border-[#29684e] text-xs font-semibold text-[#34f5a8] hover:bg-[#19362f] disabled:opacity-60 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Browse &amp; Upload</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((img) => (
            <article
              key={img.filename}
              className="rounded-lg bg-[#0c1318] border border-[#1f3440] overflow-hidden flex flex-col"
            >
              <div className="h-36 bg-[#05080b] border-b border-[#18262e] flex items-center justify-center p-1.5 overflow-hidden">
                <img
                  src={img.url}
                  alt={img.filename}
                  className="max-w-full max-h-full w-auto h-auto object-contain"
                />
              </div>
              <div className="p-3 space-y-2.5 flex-1 flex flex-col justify-between">
                <div className="min-w-0">
                  <div
                    className="text-xs font-medium text-[#e6f5ef] truncate"
                    title={img.filename}
                  >
                    {img.filename}
                  </div>
                  <div className="text-[10px] font-mono-term text-[#7d9891] mt-0.5 flex items-center justify-between gap-2">
                    <span className="truncate">{img.url}</span>
                    <span className="shrink-0 tabular-nums">{formatFileSize(img.sizeBytes)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onUseInProduct(img.url)}
                    className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded bg-[#132924] border border-[#265c47] text-[11px] font-semibold text-[#34f5a8] hover:bg-[#19362f] cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    <span>Use</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyPath(img)}
                    title="Copy local image path"
                    aria-label={`Copy path for ${img.filename}`}
                    className="flex items-center gap-1 px-2 py-1.5 rounded border border-[#26404d] bg-[#0a1217] text-[11px] text-[#b8cfc9] hover:text-[#4cd8ff] cursor-pointer"
                  >
                    {copiedName === img.filename ? (
                      <Check className="w-3 h-3 text-[#34f5a8]" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3 h-3" aria-hidden="true" />
                    )}
                    <span>{copiedName === img.filename ? 'Copied' : 'Path'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={deletingName === img.filename}
                    onClick={() => handleDelete(img)}
                    title="Delete image file"
                    aria-label={`Delete ${img.filename}`}
                    className="p-1.5 rounded border border-[#3a2626] bg-[#1a1010] text-[#ff878f] hover:border-[#ff6f7b] disabled:opacity-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

import { FileText, Loader2, Trash2, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ApiError, apiGet, apiPost } from '@/cms/api';
import { Button, Notice } from './ui';

export interface MediaFile {
    url: string;
    name: string;
    size: number;
}

const MAX_SIDE = 1920;

/**
 * Shrink large photos before uploading. Drawing to a canvas also drops the
 * location data phones store inside photos.
 */
async function prepare(file: File): Promise<File> {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;

    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => null);
    if (!bitmap) throw new ApiError('That image could not be opened. Try saving it as a JPG.');

    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, file.type, 0.85));
    if (!blob) throw new ApiError('That image could not be prepared. Try a smaller one.');
    // Browsers that can't write a format fall back to PNG, so use the type we really got.
    return new File([blob], file.name, { type: blob.type });
}

export const isPdf = (url: string) => /\.pdf$/i.test(url);

export function MediaLibrary({ initial, accept, onPick }: { initial?: MediaFile[]; accept: 'image' | 'pdf' | 'all'; onPick?: (url: string) => void }) {
    const [files, setFiles] = useState<MediaFile[] | null>(initial ?? null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    const attempt = async (work: () => Promise<void>) => {
        setBusy(true);
        setError('');
        try {
            await work();
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
        }
        setBusy(false);
    };

    useEffect(() => {
        if (!initial) attempt(async () => setFiles((await apiGet<{ files: MediaFile[] }>('/admin/media/files')).files));
    }, [initial]);

    const upload = (list: FileList | null) =>
        attempt(async () => {
            let last = '';
            for (const file of Array.from(list ?? [])) {
                const body = new FormData();
                body.append('file', await prepare(file));
                const result = await apiPost<{ url: string; files: MediaFile[] }>('/admin/media', body);
                setFiles(result.files);
                last = result.url;
            }
            if (last && list?.length === 1 && isPdf(last) === (accept === 'pdf')) onPick?.(last);
        });

    const remove = (file: MediaFile) => {
        if (!window.confirm(`Delete ${file.name}? This can't be undone.`)) return;
        attempt(async () => setFiles((await apiPost<{ files: MediaFile[] }>(`/admin/media/${file.name}/delete`)).files));
    };

    const shown = (files ?? []).filter((f) => accept === 'all' || isPdf(f.url) === (accept === 'pdf'));

    return (
        <div
            className="space-y-5"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
                e.preventDefault();
                upload(e.dataTransfer.files);
            }}
        >
            <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary" disabled={busy} onClick={() => inputRef.current?.click()}>
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Upload className="h-4 w-4" aria-hidden />}
                    {busy ? 'Working…' : 'Upload'}
                </Button>
                <p className="text-sm text-foreground/65">
                    {accept === 'pdf' ? 'PDF, up to 8 MB.' : accept === 'image' ? 'JPG, PNG or WebP. Large photos are made smaller for you.' : 'Images and PDFs. Large photos are made smaller for you.'}
                </p>
                <input
                    ref={inputRef}
                    type="file"
                    multiple
                    hidden
                    accept={accept === 'pdf' ? 'application/pdf' : accept === 'image' ? 'image/jpeg,image/png,image/webp' : 'image/jpeg,image/png,image/webp,application/pdf'}
                    onChange={(e) => {
                        upload(e.target.files).then(() => {
                            if (inputRef.current) inputRef.current.value = '';
                        });
                    }}
                />
            </div>
            {error && <Notice tone="error">{error}</Notice>}
            {files && shown.length === 0 && (
                <p className="rounded-lg border border-dashed border-border px-4 py-12 text-center text-sm text-foreground/65">Nothing here yet. Upload a file, or drop one here.</p>
            )}
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {shown.map((file) => {
                    const thumb = isPdf(file.url) ? (
                        <FileText className="h-10 w-10 text-foreground/50" aria-hidden />
                    ) : (
                        <img src={file.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                    );
                    const frame = 'flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg border border-border bg-foreground/5 outline-none focus-visible:ring-2 focus-visible:ring-foreground/50';
                    return (
                        <li key={file.url}>
                            {onPick ? (
                                <button type="button" className={`${frame} hover:border-foreground`} onClick={() => onPick(file.url)} aria-label={`Use ${file.name}`}>
                                    {thumb}
                                </button>
                            ) : (
                                <a href={file.url} target="_blank" rel="noopener" className={frame} aria-label={`Open ${file.name}`}>
                                    {thumb}
                                </a>
                            )}
                            <div className="mt-1.5 flex items-center gap-1">
                                <p className="min-w-0 flex-1 truncate text-xs text-foreground/70" title={file.name}>
                                    {file.name}
                                    <span className="block text-foreground/55">{Math.max(1, Math.round(file.size / 1024))} KB</span>
                                </p>
                                {!onPick && (
                                    <Button variant="danger" className="w-10 px-0" disabled={busy} onClick={() => remove(file)} aria-label={`Delete ${file.name}`}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

export function MediaDialog({ accept, onPick, onClose }: { accept: 'image' | 'pdf'; onPick: (url: string) => void; onClose: () => void }) {
    const ref = useRef<HTMLDialogElement>(null);
    useEffect(() => ref.current?.showModal(), []);

    return (
        <dialog
            ref={ref}
            onClose={onClose}
            onClick={(e) => e.target === ref.current && ref.current?.close()}
            aria-label="Choose a file"
            className="m-auto max-h-[85dvh] w-[min(56rem,92vw)] overflow-y-auto rounded-xl border border-border bg-background p-0 text-foreground"
        >
            <div className="p-5 sm:p-6">
                <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-lg font-semibold">{accept === 'pdf' ? 'Choose a PDF' : 'Choose an image'}</h2>
                    <Button variant="ghost" onClick={() => ref.current?.close()}>
                        Cancel
                    </Button>
                </div>
                <MediaLibrary
                    accept={accept}
                    onPick={(url) => {
                        onPick(url);
                        ref.current?.close();
                    }}
                />
            </div>
        </dialog>
    );
}

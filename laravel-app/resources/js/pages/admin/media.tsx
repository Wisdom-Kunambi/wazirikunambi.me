import { usePage } from '@inertiajs/react';
import { MediaLibrary, type MediaFile } from '@/components/admin/media-picker';
import AdminLayout from '@/layouts/admin-layout';

export default function Media() {
    const { files } = usePage<{ files: MediaFile[]; [key: string]: unknown }>().props;
    return (
        <AdminLayout title="Media">
            <div className="mx-auto max-w-5xl">
                <MediaLibrary initial={files} accept="all" />
            </div>
        </AdminLayout>
    );
}

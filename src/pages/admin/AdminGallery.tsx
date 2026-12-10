import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { 
  Plus, 
  Upload, 
  Trash2, 
  Edit, 
  Eye, 
  EyeOff,
  Loader2,
  X,
  Play,
  Image as ImageIcon,
  Video,
  Star,
  GripVertical,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  Search,
  Maximize2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface GalleryItem {
  id: string;
  title: string;
  description: string | null;
  image_url: string;
  tags: string[];
  collection: string | null;
  is_visible: boolean;
  display_order: number;
  created_at: string;
  media_type: 'image' | 'video';
  video_url: string | null;
  thumbnail_url: string | null;
  is_featured?: boolean;
  is_cover?: boolean;
}

export default function AdminGallery() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [uploading, setUploading] = useState(false);
  
  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [collection, setCollection] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [isVisible, setIsVisible] = useState(true);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);

  // Bulk upload state
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [bulkFiles, setBulkFiles] = useState<{ file: File; preview: string; title: string }[]>([]);
  const [bulkCollection, setBulkCollection] = useState('');
  const [bulkTags, setBulkTags] = useState('');
  const [bulkVisible, setBulkVisible] = useState(true);
  const [bulkUploading, setBulkUploading] = useState(false);
  const [bulkProgress, setBulkProgress] = useState<{ done: number; total: number }>({ done: 0, total: 0 });
  type UploadResult = { name: string; ok: boolean; stage?: 'upload' | 'insert'; error?: string };
  const [bulkResults, setBulkResults] = useState<UploadResult[]>([]);
  const [submitResults, setSubmitResults] = useState<UploadResult[]>([]);

  // Filter / arrange state
  const [search, setSearch] = useState('');
  const [collectionFilter, setCollectionFilter] = useState<string>('all');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'visible' | 'hidden'>('all');
  const [savingOrder, setSavingOrder] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [lightboxTitle, setLightboxTitle] = useState<string>('');
  const [lightboxZoom, setLightboxZoom] = useState(1);
  const [lightboxPan, setLightboxPan] = useState({ x: 0, y: 0 });

  const openLightbox = (url: string, title: string) => {
    setLightboxUrl(url);
    setLightboxTitle(title);
    setLightboxZoom(1);
    setLightboxPan({ x: 0, y: 0 });
  };
  const closeLightbox = () => setLightboxUrl(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const getNextDisplayOrder = async (): Promise<number> => {
    const { data } = await supabase
      .from('gallery_items')
      .select('display_order')
      .order('display_order', { ascending: false })
      .limit(1);
    const max = data?.[0]?.display_order ?? 0;
    return max + 10;
  };

  const fetchItems = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('gallery_items')
        .select('*')
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (error) throw error;
      const galleryItems = (data || []).map(item => ({
        ...item,
        media_type: item.media_type || 'image',
      })) as GalleryItem[];
      setItems(galleryItems);
    } catch (error) {
      console.error('Error fetching gallery items:', error);
      toast({
        title: 'Error',
        description: 'Failed to load gallery items',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const revokePreviews = (previews: string[]) => {
    previews.forEach((p) => {
      if (p.startsWith('blob:')) URL.revokeObjectURL(p);
    });
  };

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCollection('');
    setTagsInput('');
    setIsVisible(true);
    revokePreviews(imagePreviews);
    setImageFiles([]);
    setImagePreviews([]);
    setEditingItem(null);
    setMediaType('image');
    setVideoUrl('');
    setThumbnailFile(null);
    setThumbnailPreview(null);
    setSubmitResults([]);
  };

  const handleOpenDialog = (item?: GalleryItem) => {
    if (item) {
      setEditingItem(item);
      setTitle(item.title);
      setDescription(item.description || '');
      setCollection(item.collection || '');
      setTagsInput(item.tags?.join(', ') || '');
      setIsVisible(item.is_visible);
      revokePreviews(imagePreviews);
      setImageFiles([]);
      setImagePreviews([item.image_url]);
      setMediaType(item.media_type || 'image');
      setVideoUrl(item.video_url || '');
      setThumbnailPreview(item.thumbnail_url || null);
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    resetForm();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (mediaType === 'video') {
      // Video mode: keep single-file selection
      revokePreviews(imagePreviews);
      const file = files[0];
      setImageFiles([file]);
      setImagePreviews([URL.createObjectURL(file)]);
    } else {
      // Image mode (new or editing): append selections.
      // When editing, newly added files are inserted as additional rows in the
      // same collection on submit — the original image is preserved.
      const newPreviews = files.map((file) => URL.createObjectURL(file));
      setImageFiles((prev) => [...prev, ...files]);
      setImagePreviews((prev) => [...prev, ...newPreviews]);
    }
    e.target.value = '';
  };

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setThumbnailFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnailPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      toast({
        title: 'Error',
        description: 'Title is required',
        variant: 'destructive',
      });
      return;
    }

    // For new items: require image for image type, or video URL for video type
    if (!editingItem) {
      if (mediaType === 'image' && imageFiles.length === 0) {
        toast({
          title: 'Error',
          description: 'Please upload at least one image',
          variant: 'destructive',
        });
        return;
      }
      if (mediaType === 'video' && !videoUrl && imageFiles.length === 0) {
        toast({
          title: 'Error',
          description: 'Please provide a video URL or upload a video',
          variant: 'destructive',
        });
        return;
      }
    }

    setUploading(true);

    try {
      // For new items: collect uploaded URLs to insert.
      // For editing: existing image stays; newly uploaded files become additional rows.
      let imageUrls: string[] = [];
      let thumbnailUrl = editingItem?.thumbnail_url || '';

      // Upload new image(s) if selected
      for (const file of imageFiles) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
        const filePath = `${user?.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('gallery')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('gallery')
          .getPublicUrl(filePath);

        imageUrls.push(urlData.publicUrl);
      }

      // Upload thumbnail if selected (for videos)
      if (thumbnailFile) {
        const fileExt = thumbnailFile.name.split('.').pop();
        const fileName = `thumb_${Date.now()}.${fileExt}`;
        const filePath = `${user?.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('gallery')
          .upload(filePath, thumbnailFile);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('gallery')
          .getPublicUrl(filePath);

        thumbnailUrl = urlData.publicUrl;
      }

      const tags = tagsInput.split(',').map(tag => tag.trim()).filter(Boolean);
      const baseTitle = title.trim();

      if (editingItem) {
        // Update existing row's metadata (image stays unless this is a video edit).
        const itemData: any = {
          title: baseTitle,
          description: description.trim() || null,
          tags,
          collection: collection.trim() || null,
          is_visible: isVisible,
          created_by: user?.id,
          media_type: mediaType,
          video_url: mediaType === 'video' ? videoUrl.trim() || null : null,
          thumbnail_url: mediaType === 'video' ? thumbnailUrl || null : editingItem.thumbnail_url,
        };
        // If video edit, allow replacing the displayed image with a newly uploaded one.
        if (mediaType === 'video' && imageUrls[0]) {
          itemData.image_url = imageUrls[0];
        }

        const { error: updateErr } = await supabase
          .from('gallery_items')
          .update(itemData)
          .eq('id', editingItem.id);
        if (updateErr) throw updateErr;

        const results: UploadResult[] = [{ name: `${baseTitle} (updated)`, ok: true }];

        // If the user added more image files while editing an image item,
        // insert them as additional rows in the same collection so the whole
        // batch becomes part of this album.
        let addedCount = 0;
        if (mediaType === 'image' && imageUrls.length > 0) {
          const nextOrder = await getNextDisplayOrder();
          for (let i = 0; i < imageUrls.length; i++) {
            const url = imageUrls[i];
            const file = imageFiles[i];
            const rowTitle = baseTitle
              ? `${baseTitle} - ${file?.name.replace(/\.[^.]+$/, '') || i + 1}`
              : file?.name.replace(/\.[^.]+$/, '') || `Untitled ${i + 1}`;
            const { data: insRow, error: insErr } = await supabase
              .from('gallery_items')
              .insert({
                title: rowTitle,
                description: description.trim() || null,
                image_url: url,
                tags,
                collection: collection.trim() || null,
                is_visible: isVisible,
                created_by: user?.id,
                media_type: 'image',
                video_url: null,
                thumbnail_url: url,
                display_order: nextOrder + i,
              })
              .select('id')
              .single();
            if (insErr || !insRow) {
              results.push({ name: rowTitle, ok: false, stage: 'insert', error: insErr?.message || 'no row returned' });
            } else {
              addedCount++;
              results.push({ name: rowTitle, ok: true });
            }
          }
        }
        setSubmitResults(results);

        toast({
          title: 'Success',
          description: addedCount
            ? `Updated and added ${addedCount} new image${addedCount === 1 ? '' : 's'}`
            : 'Gallery item updated successfully',
        });
        if (results.every((r) => r.ok)) handleCloseDialog();
      } else {
        if (mediaType === 'video') {
          const videoRow = {
            title: baseTitle,
            description: description.trim() || null,
            image_url: imageUrls[0] || null,
            tags,
            collection: collection.trim() || null,
            is_visible: isVisible,
            created_by: user?.id,
            media_type: 'video',
            video_url: videoUrl.trim() || null,
            thumbnail_url: thumbnailUrl || null,
            display_order: items.length,
          };
          const { error } = await supabase
            .from('gallery_items')
            .insert([videoRow]);
          if (error) throw error;
          toast({ title: 'Success', description: 'Gallery item added successfully' });
          handleCloseDialog();
        } else {
          const nextOrder = await getNextDisplayOrder();
          const collectionName = collection.trim() || null;
          // If this collection has no cover yet, mark the first uploaded image as cover.
          let needsCover = false;
          if (collectionName) {
            const { data: existingCover } = await supabase
              .from('gallery_items')
              .select('id')
              .eq('collection', collectionName)
              .eq('is_cover', true)
              .limit(1);
            needsCover = !existingCover || existingCover.length === 0;
          } else {
            needsCover = true;
          }
          const rows = imageUrls.map((url, idx) => {
            const file = imageFiles[idx];
            const derivedTitle = imageUrls.length === 1
              ? baseTitle
              : baseTitle
                ? `${baseTitle} - ${file?.name.replace(/\.[^.]+$/, '') || idx + 1}`
                : file?.name.replace(/\.[^.]+$/, '') || `Untitled ${idx + 1}`;
            return {
              title: derivedTitle,
              description: description.trim() || null,
              image_url: url,
              thumbnail_url: url,
              tags,
              collection: collectionName,
              is_visible: isVisible,
              created_by: user?.id,
              media_type: 'image',
              video_url: null,
              display_order: nextOrder + idx,
              is_cover: needsCover && idx === 0,
            };
          });

          // Insert rows one-by-one so a single rejected row can't roll back the whole batch.
          let success = 0;
          const failures: { title: string; message: string }[] = [];
          const results: UploadResult[] = [];
          for (const row of rows) {
            const { data: insRow, error: insErr } = await supabase
              .from('gallery_items')
              .insert(row)
              .select('id')
              .single();
            if (insErr || !insRow) {
              console.error('Gallery insert failed for row:', row, insErr);
              failures.push({ title: row.title, message: insErr?.message || 'no row returned' });
              results.push({ name: row.title, ok: false, stage: 'insert', error: insErr?.message || 'no row returned' });
            } else {
              success++;
              results.push({ name: row.title, ok: true });
            }
          }
          setSubmitResults(results);

          if (failures.length === 0) {
            toast({
              title: 'Success',
              description: `${success} gallery item${success === 1 ? '' : 's'} added successfully`,
            });
            handleCloseDialog();
          } else {
            toast({
              title: 'Upload completed with errors',
              description: `${success} saved, ${failures.length} failed — see status panel inside dialog`,
              variant: 'destructive',
            });
            console.table(failures);
          }
        }
      }

      fetchItems();
    } catch (error: any) {
      console.error('Error saving gallery item:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to save gallery item',
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;

    try {
      // Also remove file from storage (best-effort) to avoid orphans
      const target = items.find((x) => x.id === id);
      const extractPath = (url: string | null | undefined): string | null => {
        if (!url) return null;
        const m = url.match(/\/storage\/v1\/object\/public\/gallery\/(.+)$/);
        return m ? m[1] : null;
      };
      const paths = [extractPath(target?.image_url), extractPath(target?.thumbnail_url)]
        .filter(Boolean) as string[];
      if (paths.length) {
        await supabase.storage.from('gallery').remove(paths);
      }

      const { error } = await supabase
        .from('gallery_items')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Gallery item deleted successfully',
      });

      fetchItems();
    } catch (error) {
      console.error('Error deleting gallery item:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete gallery item',
        variant: 'destructive',
      });
    }
  };

  const toggleVisibility = async (id: string, currentVisibility: boolean) => {
    try {
      const { error } = await supabase
        .from('gallery_items')
        .update({ is_visible: !currentVisibility })
        .eq('id', id);

      if (error) throw error;

      setItems(items.map(item => 
        item.id === id ? { ...item, is_visible: !currentVisibility } : item
      ));

      toast({
        title: 'Success',
        description: `Item ${!currentVisibility ? 'visible' : 'hidden'}`,
      });
    } catch (error) {
      console.error('Error updating visibility:', error);
      toast({
        title: 'Error',
        description: 'Failed to update visibility',
        variant: 'destructive',
      });
    }
  };

  const toggleFeatured = async (id: string, current: boolean) => {
    try {
      const { error } = await supabase
        .from('gallery_items')
        .update({ is_featured: !current })
        .eq('id', id);
      if (error) throw error;
      setItems(items.map((item) => (item.id === id ? { ...item, is_featured: !current } : item)));
      toast({
        title: !current ? 'Featured on homepage' : 'Removed from featured',
        description: !current ? 'This image will appear in the homepage gallery.' : '',
      });
    } catch (error) {
      console.error('Error updating featured:', error);
      toast({ title: 'Error', description: 'Failed to update featured', variant: 'destructive' });
    }
  };

  const handleBulkFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const next = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      title: file.name.replace(/\.[^.]+$/, ''),
    }));
    setBulkFiles((prev) => [...prev, ...next]);
    e.target.value = '';
  };

  const removeBulkFile = (idx: number) => {
    setBulkFiles((prev) => {
      const copy = [...prev];
      const [removed] = copy.splice(idx, 1);
      if (removed) URL.revokeObjectURL(removed.preview);
      return copy;
    });
  };

  const resetBulk = () => {
    bulkFiles.forEach((f) => URL.revokeObjectURL(f.preview));
    setBulkFiles([]);
    setBulkCollection('');
    setBulkTags('');
    setBulkVisible(true);
    setBulkProgress({ done: 0, total: 0 });
    setBulkResults([]);
  };

  const handleBulkUpload = async () => {
    if (!bulkFiles.length) {
      toast({ title: 'Error', description: 'Select at least one image', variant: 'destructive' });
      return;
    }
    setBulkUploading(true);
    setBulkProgress({ done: 0, total: bulkFiles.length });
    setBulkResults([]);
    const tags = bulkTags.split(',').map((t) => t.trim()).filter(Boolean);
    let success = 0;
    const failures: string[] = [];
    const results: UploadResult[] = [];
    let nextOrder = await getNextDisplayOrder();

    for (let i = 0; i < bulkFiles.length; i++) {
      const entry = bulkFiles[i];
      try {
        const ext = entry.file.name.split('.').pop();
        const fileName = `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const filePath = `${user?.id}/${fileName}`;
        const { error: upErr } = await supabase.storage
          .from('gallery')
          .upload(filePath, entry.file);
        if (upErr) {
          results.push({ name: entry.file.name, ok: false, stage: 'upload', error: upErr.message });
          failures.push(entry.file.name);
          setBulkResults([...results]);
          continue;
        }
        const { data: urlData } = supabase.storage.from('gallery').getPublicUrl(filePath);
        const { data: insRow, error: insErr } = await supabase.from('gallery_items').insert({
          title: entry.title.trim() || entry.file.name,
          description: null,
          image_url: urlData.publicUrl,
          tags,
          collection: bulkCollection.trim() || null,
          is_visible: bulkVisible,
          created_by: user?.id,
          media_type: 'image',
          video_url: null,
          thumbnail_url: urlData.publicUrl,
          display_order: nextOrder++,
        }).select('id').single();
        if (insErr || !insRow) {
          results.push({ name: entry.file.name, ok: false, stage: 'insert', error: insErr?.message || 'no row returned' });
          failures.push(entry.file.name);
          setBulkResults([...results]);
          continue;
        }
        results.push({ name: entry.file.name, ok: true });
        setBulkResults([...results]);
        success++;
      } catch (err: any) {
        console.error('Bulk upload failed for', entry.file.name, err);
        results.push({ name: entry.file.name, ok: false, error: err?.message || String(err) });
        setBulkResults([...results]);
        failures.push(entry.file.name);
      } finally {
        setBulkProgress({ done: i + 1, total: bulkFiles.length });
      }
    }

    setBulkUploading(false);
    if (failures.length) console.table(results.filter((r) => !r.ok));
    toast({
      title: failures.length ? 'Upload completed with errors' : 'Success',
      description: `${success} uploaded${failures.length ? `, ${failures.length} failed — see status panel` : ''}`,
      variant: failures.length ? 'destructive' : 'default',
    });
    fetchItems();
    if (!failures.length) {
      resetBulk();
      setIsBulkOpen(false);
    }
  };

  // ---- Filtering & reordering ----
  const collections = Array.from(
    new Set(items.map((i) => i.collection).filter(Boolean) as string[])
  ).sort();

  const filteredItems = items.filter((it) => {
    if (visibilityFilter === 'visible' && !it.is_visible) return false;
    if (visibilityFilter === 'hidden' && it.is_visible) return false;
    if (collectionFilter !== 'all' && (it.collection || '') !== collectionFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${it.title} ${it.collection ?? ''} ${(it.tags || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const isFiltered =
    search.trim() !== '' || collectionFilter !== 'all' || visibilityFilter !== 'all';

  const persistOrder = async (ordered: GalleryItem[]) => {
    setSavingOrder(true);
    try {
      const updates = ordered.map((it, idx) => ({ id: it.id, display_order: (idx + 1) * 10 }));
      const changed = updates.filter((u, i) => ordered[i].display_order !== u.display_order);
      const results = await Promise.all(
        changed.map((u) =>
          supabase.from('gallery_items').update({ display_order: u.display_order }).eq('id', u.id)
        )
      );
      const firstErr = results.find((r) => r.error)?.error;
      if (firstErr) throw firstErr;
      setItems(ordered.map((it, idx) => ({ ...it, display_order: (idx + 1) * 10 })));
    } catch (err: any) {
      console.error('Reorder failed:', err);
      toast({
        title: 'Reorder failed',
        description: err?.message || 'Could not save the new order',
        variant: 'destructive',
      });
      fetchItems();
    } finally {
      setSavingOrder(false);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const next = arrayMove(items, oldIndex, newIndex);
    setItems(next);
    persistOrder(next);
  };

  const moveItem = (id: string, dir: -1 | 1) => {
    const idx = items.findIndex((i) => i.id === id);
    if (idx < 0) return;
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = arrayMove(items, idx, target);
    setItems(next);
    persistOrder(next);
  };

  // Reorder within a single collection by swapping display_order with the
  // neighbour above/below in that collection only.
  const moveWithinCollection = async (item: GalleryItem, dir: -1 | 1) => {
    if (!item.collection) return;
    const peers = items
      .filter((i) => (i.collection || '') === item.collection)
      .sort((a, b) => a.display_order - b.display_order);
    const idx = peers.findIndex((p) => p.id === item.id);
    const targetIdx = idx + dir;
    if (idx < 0 || targetIdx < 0 || targetIdx >= peers.length) return;
    const a = peers[idx];
    const b = peers[targetIdx];
    try {
      const [r1, r2] = await Promise.all([
        supabase.from('gallery_items').update({ display_order: b.display_order }).eq('id', a.id),
        supabase.from('gallery_items').update({ display_order: a.display_order }).eq('id', b.id),
      ]);
      if (r1.error || r2.error) throw r1.error || r2.error;
      setItems((prev) =>
        prev.map((it) => {
          if (it.id === a.id) return { ...it, display_order: b.display_order };
          if (it.id === b.id) return { ...it, display_order: a.display_order };
          return it;
        })
      );
    } catch (err: any) {
      console.error('Reorder within collection failed:', err);
      toast({ title: 'Reorder failed', description: err?.message || 'Try again', variant: 'destructive' });
      fetchItems();
    }
  };

  // Delete an image from inside the edit dialog without the confirm popup
  // looping back to the full-grid handler.
  const deleteFromPanel = async (target: GalleryItem) => {
    if (!confirm(`Delete "${target.title}"? This removes the image from the album.`)) return;
    try {
      const extractPath = (url: string | null | undefined): string | null => {
        if (!url) return null;
        const m = url.match(/\/storage\/v1\/object\/public\/gallery\/(.+)$/);
        return m ? m[1] : null;
      };
      const paths = [extractPath(target.image_url), extractPath(target.thumbnail_url)].filter(Boolean) as string[];
      if (paths.length) await supabase.storage.from('gallery').remove(paths);
      const { error } = await supabase.from('gallery_items').delete().eq('id', target.id);
      if (error) throw error;
      setItems((prev) => prev.filter((it) => it.id !== target.id));
      // If the user deleted the row currently being edited, close the form.
      if (editingItem?.id === target.id) {
        handleCloseDialog();
      }
      toast({ title: 'Deleted', description: `"${target.title}" removed.` });
    } catch (err: any) {
      console.error('Delete from panel failed:', err);
      toast({ title: 'Delete failed', description: err?.message || 'Try again', variant: 'destructive' });
    }
  };

  const setAsCover = async (item: GalleryItem) => {
    if (!item.collection) {
      toast({
        title: 'No collection',
        description: 'Add a collection to this item first, then it can be a cover.',
        variant: 'destructive',
      });
      return;
    }
    try {
      // Unset previous cover(s) in this collection
      const { error: clearErr } = await supabase
        .from('gallery_items')
        .update({ is_cover: false })
        .eq('collection', item.collection)
        .neq('id', item.id);
      if (clearErr) throw clearErr;
      const { error: setErr } = await supabase
        .from('gallery_items')
        .update({ is_cover: true })
        .eq('id', item.id);
      if (setErr) throw setErr;
      setItems((prev) =>
        prev.map((it) =>
          it.collection === item.collection
            ? { ...it, is_cover: it.id === item.id }
            : it
        )
      );
      toast({ title: 'Cover updated', description: `"${item.title}" is now the album cover.` });
    } catch (err: any) {
      console.error('Set cover failed:', err);
      toast({
        title: 'Could not set cover',
        description: err?.message || 'Try again',
        variant: 'destructive',
      });
    }
  };

  // Upload a dedicated cover image for the album currently being edited.
  // The file becomes a normal gallery_item row flagged is_cover=true so the
  // public gallery picks it up as the album thumbnail. Any previous cover in
  // the same collection is unset automatically.
  const uploadCustomCover = async (file: File) => {
    if (!editingItem?.collection) {
      toast({
        title: 'No collection',
        description: 'Set a collection on this album first.',
        variant: 'destructive',
      });
      return;
    }
    const collectionName = editingItem.collection;
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `cover_${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
      const filePath = `${user?.id}/${fileName}`;
      const { error: upErr } = await supabase.storage.from('gallery').upload(filePath, file);
      if (upErr) throw upErr;
      const { data: urlData } = supabase.storage.from('gallery').getPublicUrl(filePath);
      const url = urlData.publicUrl;

      // Unset previous cover(s) in this collection
      await supabase
        .from('gallery_items')
        .update({ is_cover: false })
        .eq('collection', collectionName);

      const nextOrder = await getNextDisplayOrder();
      const { error: insErr } = await supabase
        .from('gallery_items')
        .insert({
          title: `${collectionName} – cover`,
          description: null,
          image_url: url,
          thumbnail_url: url,
          tags: [],
          collection: collectionName,
          is_visible: true,
          created_by: user?.id,
          media_type: 'image',
          video_url: null,
          display_order: nextOrder,
          is_cover: true,
        });
      if (insErr) throw insErr;

      await fetchItems();
      toast({ title: 'Cover uploaded', description: 'New album cover set.' });
    } catch (err: any) {
      console.error('Upload cover failed:', err);
      toast({
        title: 'Could not upload cover',
        description: err?.message || 'Try again',
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl text-foreground">Gallery Management</h1>
          <p className="text-muted-foreground mt-1">Upload and manage your gallery images and videos</p>
        </div>
        <div className="flex gap-2">
        <Button variant="outline" onClick={() => setIsBulkOpen(true)}>
          <Upload className="h-4 w-4 mr-2" />
          Bulk Upload Images
        </Button>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="gold" onClick={() => handleOpenDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Add Media
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingItem ? 'Edit Media' : 'Add New Media'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              {/* Media Type Selection */}
              <div className="space-y-2">
                <Label>Media Type</Label>
                <RadioGroup 
                  value={mediaType} 
                  onValueChange={(value) => {
                    const newType = value as 'image' | 'video';
                    if (newType === 'video' && imageFiles.length > 1) {
                      const keepFile = imageFiles[0];
                      const keepPreview = imagePreviews[0];
                      revokePreviews(imagePreviews.slice(1));
                      setImageFiles([keepFile]);
                      setImagePreviews([keepPreview]);
                    }
                    setMediaType(newType);
                  }}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="image" id="type-image" />
                    <Label htmlFor="type-image" className="flex items-center cursor-pointer">
                      <ImageIcon className="h-4 w-4 mr-2" />
                      Image
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="video" id="type-video" />
                    <Label htmlFor="type-video" className="flex items-center cursor-pointer">
                      <Video className="h-4 w-4 mr-2" />
                      Video
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Album cover — upload a dedicated image or pick one from the album below */}
              {editingItem && mediaType === 'image' && editingItem.collection && (() => {
                const peersForCover = items
                  .filter((i) => (i.collection || '') === editingItem.collection && i.media_type === 'image')
                  .sort((a, b) => a.display_order - b.display_order);
                const explicitCover = peersForCover.find((i) => i.is_cover);
                const currentCover = explicitCover || peersForCover[0];
                const isFallback = !explicitCover && !!currentCover;
                return (
                  <div className="space-y-2 border border-border rounded-lg p-3 bg-muted/30">
                    <Label className="text-sm">Album cover</Label>
                    <div className="flex items-center gap-3">
                      <div className="w-20 h-20 rounded-md overflow-hidden border border-border bg-background flex items-center justify-center shrink-0">
                        {currentCover ? (
                          <img
                            src={currentCover.thumbnail_url || currentCover.image_url}
                            alt="Current cover"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="h-6 w-6 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-muted-foreground mb-2">
                          {!currentCover
                            ? 'No photos yet — upload one below or set a custom cover.'
                            : isFallback
                            ? 'Using the first photo as the cover. Upload a custom one or click ★ on a photo below to choose.'
                            : 'This image is shown as the album thumbnail on the public site.'}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <label className="cursor-pointer inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded border border-border hover:bg-muted">
                            <Upload className="h-3.5 w-3.5" />
                            Upload custom cover
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) uploadCustomCover(f);
                                e.target.value = '';
                              }}
                            />
                          </label>
                          <span className="text-[11px] text-muted-foreground self-center">
                            or click ★ on any photo below to use it as cover
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Existing images in this collection */}
              {editingItem && mediaType === 'image' && editingItem.collection && (() => {
                const peers = items
                  .filter((i) => (i.collection || '') === editingItem.collection && i.media_type === 'image')
                  .sort((a, b) => a.display_order - b.display_order);
                return (
                  <div className="space-y-2 border border-border rounded-lg p-3 bg-muted/30">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">
                        {peers.length} photo{peers.length === 1 ? '' : 's'} in “{editingItem.collection}”
                      </Label>
                      <Button type="button" variant="ghost" size="sm" onClick={() => fetchItems()}>
                        <RefreshCw className="h-3.5 w-3.5 mr-1" /> Reload
                      </Button>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-72 overflow-y-auto pr-1">
                      {peers.map((p, i) => {
                        const isCurrent = p.id === editingItem.id;
                        return (
                          <div
                            key={p.id}
                            className={`relative group rounded-md overflow-hidden border ${
                              isCurrent ? 'border-primary ring-1 ring-primary' : 'border-border'
                            } bg-background`}
                          >
                            <button
                              type="button"
                              onClick={() => handleOpenDialog(p)}
                              className="block w-full aspect-square"
                              title="Edit this image"
                            >
                              <img
                                src={p.thumbnail_url || p.image_url}
                                alt={p.title}
                                className="w-full h-full object-cover"
                                loading="lazy"
                              />
                            </button>
                            {p.is_cover && (
                              <span className="absolute top-1 left-1 bg-primary text-primary-foreground text-[9px] uppercase tracking-wide px-1.5 py-0.5 rounded">
                                Cover
                              </span>
                            )}
                            {!p.is_visible && (
                              <span className="absolute top-1 right-1 bg-background/90 text-foreground text-[9px] uppercase tracking-wide px-1.5 py-0.5 rounded border border-border">
                                Hidden
                              </span>
                            )}
                            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-0.5 p-1 bg-background/85 opacity-0 group-hover:opacity-100 transition-opacity">
                              <div className="flex gap-0.5">
                                <button
                                  type="button"
                                  onClick={() => moveWithinCollection(p, -1)}
                                  disabled={i === 0}
                                  className="p-1 rounded hover:bg-muted disabled:opacity-30"
                                  title="Move up"
                                >
                                  <ArrowUp className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moveWithinCollection(p, 1)}
                                  disabled={i === peers.length - 1}
                                  className="p-1 rounded hover:bg-muted disabled:opacity-30"
                                  title="Move down"
                                >
                                  <ArrowDown className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openLightbox(p.image_url, p.title)}
                                  className="p-1 rounded hover:bg-muted"
                                  title="View full screen"
                                >
                                  <Maximize2 className="h-3 w-3" />
                                </button>
                              </div>
                              <div className="flex gap-0.5">
                                <button
                                  type="button"
                                  onClick={() => setAsCover(p)}
                                  className={`p-1 rounded hover:bg-muted ${p.is_cover ? 'text-primary' : ''}`}
                                  title="Set as album cover"
                                >
                                  <Star className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleVisibility(p.id, p.is_visible)}
                                  className="p-1 rounded hover:bg-muted"
                                  title={p.is_visible ? 'Hide' : 'Show'}
                                >
                                  {p.is_visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteFromPanel(p)}
                                  className="p-1 rounded hover:bg-destructive hover:text-destructive-foreground"
                                  title="Delete"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Click any image to edit its details. Use the uploader below to add more to this album.
                    </p>
                  </div>
                );
              })()}

              {/* Image/Video Upload */}
              <div className="space-y-2">
                <Label>{mediaType === 'image' ? 'Image' : 'Video File (optional)'}</Label>
                <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                  {imagePreviews.length > 0 ? (
                    <div className="space-y-3">
                      <div className={`grid gap-3 ${mediaType === 'image' ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1'}`}>
                        {imagePreviews.map((preview, idx) => (
                          <div key={preview + idx} className="relative inline-block">
                            <img
                              src={preview}
                              alt={`Preview ${idx + 1}`}
                              className={`rounded-lg ${mediaType === 'image' ? 'h-32 w-full object-cover' : 'max-h-48 mx-auto'}`}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const previewToRemove = imagePreviews[idx];
                                setImageFiles((prev) => prev.filter((_, i) => i !== idx));
                                setImagePreviews((prev) => prev.filter((_, i) => i !== idx));
                                if (previewToRemove.startsWith('blob:')) URL.revokeObjectURL(previewToRemove);
                              }}
                              className="absolute -top-2 -right-2 p-1 bg-destructive text-destructive-foreground rounded-full"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                      <label className="cursor-pointer inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
                        <Upload className="h-4 w-4" />
                        Add more {mediaType === 'image' ? 'images' : 'videos'}
                        <input
                          type="file"
                          accept={mediaType === 'image' ? 'image/*' : 'image/*,video/*'}
                          multiple={mediaType === 'image'}
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>
                    </div>
                  ) : (
                    <label className="cursor-pointer">
                      <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">
                        Click to upload {mediaType === 'image' ? 'image(s)' : 'video or image'}
                      </p>
                      <input
                        type="file"
                        accept={mediaType === 'image' ? 'image/*' : 'image/*,video/*'}
                        multiple={mediaType === 'image'}
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* Video URL (for video type) */}
              {mediaType === 'video' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="videoUrl">Video URL (YouTube, Instagram, or direct link)</Label>
                    <Input
                      id="videoUrl"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      placeholder="https://youtube.com/watch?v=... or https://instagram.com/reel/..."
                    />
                    <p className="text-xs text-muted-foreground">
                      Supports YouTube, Instagram reels, or direct video URLs
                    </p>
                  </div>

                  {/* Thumbnail Upload */}
                  <div className="space-y-2">
                    <Label>Thumbnail Image (optional)</Label>
                    <div className="border-2 border-dashed border-border rounded-lg p-4 text-center">
                      {thumbnailPreview ? (
                        <div className="relative inline-block">
                          <img 
                            src={thumbnailPreview} 
                            alt="Thumbnail Preview" 
                            className="max-h-32 rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setThumbnailFile(null);
                              setThumbnailPreview(editingItem?.thumbnail_url || null);
                            }}
                            className="absolute -top-2 -right-2 p-1 bg-destructive text-destructive-foreground rounded-full"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <label className="cursor-pointer">
                          <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                          <p className="text-xs text-muted-foreground">Upload thumbnail</p>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleThumbnailChange}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter title"
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter a description"
                  rows={3}
                />
              </div>

              {/* Collection */}
              <div className="space-y-2">
                <Label htmlFor="collection">Collection</Label>
                <Input
                  id="collection"
                  value={collection}
                  onChange={(e) => setCollection(e.target.value)}
                  placeholder="e.g., Runway, Behind-the-Scenes, Editorial"
                />
              </div>

              {/* Tags */}
              <div className="space-y-2">
                <Label htmlFor="tags">Tags (comma separated)</Label>
                <Input
                  id="tags"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="e.g., fashion, runway, pageant"
                />
              </div>

              {/* Visibility */}
              <div className="flex items-center justify-between">
                <Label htmlFor="visibility">Visible on public gallery</Label>
                <Switch
                  id="visibility"
                  checked={isVisible}
                  onCheckedChange={setIsVisible}
                />
              </div>

              {submitResults.length > 0 && (
                <div className="border border-border rounded-md p-3 max-h-40 overflow-y-auto text-xs space-y-1">
                  <p className="font-semibold mb-1">Upload status</p>
                  {submitResults.map((r, i) => (
                    <div key={i} className={r.ok ? 'text-green-500' : 'text-destructive'}>
                      {r.ok ? '✓' : '✗'} {r.name}{!r.ok && r.error ? ` — ${r.error}` : ''}
                    </div>
                  ))}
                </div>
              )}

              {/* Submit */}
              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                  Cancel
                </Button>
                <Button type="submit" variant="gold" disabled={uploading}>
                  {uploading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {editingItem ? 'Updating...' : 'Uploading...'}
                    </>
                  ) : (
                    editingItem ? 'Update' : 'Add Media'
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        <Dialog open={isBulkOpen} onOpenChange={(o) => { setIsBulkOpen(o); if (!o) resetBulk(); }}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Bulk Upload Images</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                <label className="cursor-pointer">
                  <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Click to select multiple images
                  </p>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleBulkFilesChange}
                    className="hidden"
                  />
                </label>
              </div>

              {bulkFiles.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-72 overflow-y-auto pr-1">
                  {bulkFiles.map((f, idx) => (
                    <div key={idx} className="relative border border-border rounded-lg overflow-hidden bg-card">
                      <img src={f.preview} alt={f.title} className="w-full h-24 object-cover" />
                      <button
                        type="button"
                        onClick={() => removeBulkFile(idx)}
                        className="absolute top-1 right-1 p-1 bg-destructive text-destructive-foreground rounded-full"
                        aria-label="Remove"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      <Input
                        value={f.title}
                        onChange={(e) => {
                          const v = e.target.value;
                          setBulkFiles((prev) => prev.map((p, i) => i === idx ? { ...p, title: v } : p));
                        }}
                        className="h-7 text-xs rounded-none border-0 border-t border-border"
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="bulk-collection">Collection (applied to all)</Label>
                <Input
                  id="bulk-collection"
                  value={bulkCollection}
                  onChange={(e) => setBulkCollection(e.target.value)}
                  placeholder="e.g., Runway"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bulk-tags">Tags (comma separated, applied to all)</Label>
                <Input
                  id="bulk-tags"
                  value={bulkTags}
                  onChange={(e) => setBulkTags(e.target.value)}
                  placeholder="e.g., fashion, editorial"
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="bulk-visible">Visible on public gallery</Label>
                <Switch id="bulk-visible" checked={bulkVisible} onCheckedChange={setBulkVisible} />
              </div>

              {bulkUploading && (
                <p className="text-sm text-muted-foreground">
                  Uploading {bulkProgress.done} / {bulkProgress.total}…
                </p>
              )}

              {bulkResults.length > 0 && (
                <div className="border border-border rounded-md p-3 max-h-48 overflow-y-auto text-xs space-y-1">
                  <p className="font-semibold mb-1">Upload status</p>
                  {bulkResults.map((r, i) => (
                    <div key={i} className={r.ok ? 'text-green-500' : 'text-destructive'}>
                      {r.ok ? '✓' : '✗'} {r.name}{!r.ok && r.error ? ` — [${r.stage}] ${r.error}` : ''}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => { setIsBulkOpen(false); resetBulk(); }} disabled={bulkUploading}>
                  Cancel
                </Button>
                <Button type="button" variant="gold" onClick={handleBulkUpload} disabled={bulkUploading || bulkFiles.length === 0}>
                  {bulkUploading ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Uploading…</>
                  ) : (
                    <>Upload {bulkFiles.length || ''} image{bulkFiles.length === 1 ? '' : 's'}</>
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {/* Gallery Grid */}
      {items.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-lg border border-border">
          <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No media yet</h3>
          <p className="text-muted-foreground mb-4">Get started by uploading your first image or video</p>
          <Button variant="gold" onClick={() => handleOpenDialog()}>
            <Plus className="h-4 w-4 mr-2" />
            Add Media
          </Button>
        </div>
      ) : (
        <>
          {/* Filter bar */}
          <div className="flex flex-wrap items-center gap-3 mb-4 p-3 bg-card border border-border rounded-lg">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, collection, tag…"
                className="pl-9"
              />
            </div>
            <select
              value={collectionFilter}
              onChange={(e) => setCollectionFilter(e.target.value)}
              className="h-10 px-3 rounded-md border border-input bg-background text-sm"
            >
              <option value="all">All collections</option>
              {collections.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={visibilityFilter}
              onChange={(e) => setVisibilityFilter(e.target.value as any)}
              className="h-10 px-3 rounded-md border border-input bg-background text-sm"
            >
              <option value="all">All</option>
              <option value="visible">Visible only</option>
              <option value="hidden">Hidden only</option>
            </select>
            <Button variant="outline" size="sm" onClick={fetchItems} disabled={savingOrder}>
              <RefreshCw className={`h-4 w-4 mr-2 ${savingOrder ? 'animate-spin' : ''}`} />
              Reload
            </Button>
            <span className="text-xs text-muted-foreground ml-auto">
              Showing {filteredItems.length} of {items.length}
              {savingOrder && ' · saving order…'}
            </span>
          </div>

          {isFiltered && (
            <p className="text-xs text-muted-foreground mb-2">
              Drag-to-reorder is disabled while a filter is active. Clear filters to rearrange.
            </p>
          )}

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={isFiltered ? undefined : handleDragEnd}
          >
            <SortableContext
              items={filteredItems.map((i) => i.id)}
              strategy={rectSortingStrategy}
            >
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredItems.map((item) => (
                  <SortableCard
                    key={item.id}
                    item={item}
                    disabled={isFiltered}
                    collectionCount={
                      item.collection
                        ? items.filter((i) => (i.collection || '') === item.collection).length
                        : 0
                    }
                    onEdit={() => handleOpenDialog(item)}
                    onToggleVisibility={() => toggleVisibility(item.id, item.is_visible)}
                    onToggleFeatured={() => toggleFeatured(item.id, !!item.is_featured)}
                    onSetCover={() => setAsCover(item)}
                    onDelete={() => handleDelete(item.id)}
                    onMoveUp={() => moveItem(item.id, -1)}
                    onMoveDown={() => moveItem(item.id, 1)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </>
      )}

      {lightboxUrl && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex flex-col"
          onClick={closeLightbox}
          onWheel={(e) => {
            e.preventDefault();
            const delta = e.deltaY < 0 ? 0.2 : -0.2;
            setLightboxZoom((z) => Math.max(1, Math.min(8, +(z + delta).toFixed(2))));
          }}
        >
          <div
            className="absolute top-3 right-3 flex items-center gap-2 z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                setLightboxZoom((z) => Math.max(1, +(z - 0.5).toFixed(2)));
                if (lightboxZoom - 0.5 <= 1) setLightboxPan({ x: 0, y: 0 });
              }}
              className="p-2 rounded-md bg-white/10 hover:bg-white/20 text-white"
              title="Zoom out"
            >
              <ZoomOut className="h-5 w-5" />
            </button>
            <span className="text-white text-sm w-12 text-center tabular-nums">
              {Math.round(lightboxZoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setLightboxZoom((z) => Math.min(8, +(z + 0.5).toFixed(2)))}
              className="p-2 rounded-md bg-white/10 hover:bg-white/20 text-white"
              title="Zoom in"
            >
              <ZoomIn className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setLightboxZoom(1);
                setLightboxPan({ x: 0, y: 0 });
              }}
              className="px-3 py-2 rounded-md bg-white/10 hover:bg-white/20 text-white text-xs"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={closeLightbox}
              className="p-2 rounded-md bg-white/10 hover:bg-white/20 text-white"
              title="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          {lightboxTitle && (
            <div className="absolute top-4 left-4 text-white/80 text-sm z-10 pointer-events-none">
              {lightboxTitle}
            </div>
          )}
          <div
            className="flex-1 flex items-center justify-center overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            onDoubleClick={() => {
              setLightboxZoom((z) => (z === 1 ? 2 : 1));
              setLightboxPan({ x: 0, y: 0 });
            }}
            onMouseDown={(e) => {
              if (lightboxZoom === 1) return;
              const startX = e.clientX - lightboxPan.x;
              const startY = e.clientY - lightboxPan.y;
              const onMove = (ev: MouseEvent) => {
                setLightboxPan({ x: ev.clientX - startX, y: ev.clientY - startY });
              };
              const onUp = () => {
                window.removeEventListener('mousemove', onMove);
                window.removeEventListener('mouseup', onUp);
              };
              window.addEventListener('mousemove', onMove);
              window.addEventListener('mouseup', onUp);
            }}
            style={{ cursor: lightboxZoom > 1 ? 'grab' : 'zoom-in' }}
          >
            <img
              src={lightboxUrl}
              alt={lightboxTitle}
              draggable={false}
              className="max-w-full max-h-full select-none transition-transform duration-75"
              style={{
                transform: `translate(${lightboxPan.x}px, ${lightboxPan.y}px) scale(${lightboxZoom})`,
                transformOrigin: 'center center',
              }}
            />
          </div>
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-white/60 text-xs pointer-events-none">
            Scroll to zoom · Drag to pan · Double-click to toggle · Click outside to close
          </div>
        </div>
      )}
    </div>
  );
}

interface SortableCardProps {
  item: GalleryItem;
  disabled: boolean;
  collectionCount: number;
  onEdit: () => void;
  onToggleVisibility: () => void;
  onToggleFeatured: () => void;
  onSetCover: () => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

function SortableCard({
  item,
  disabled,
  collectionCount,
  onEdit,
  onToggleVisibility,
  onToggleFeatured,
  onSetCover,
  onDelete,
  onMoveUp,
  onMoveDown,
}: SortableCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
    disabled,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : !item.is_visible ? 0.6 : 1,
    zIndex: isDragging ? 50 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group relative bg-card rounded-lg overflow-hidden border border-border"
    >
      <div className="aspect-square relative">
        <img
          src={item.thumbnail_url || item.image_url}
          alt={item.title}
          className="w-full h-full object-cover cursor-pointer"
          draggable={false}
          onClick={onEdit}
        />
        {item.media_type === 'video' && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-10 h-10 rounded-full bg-primary/80 flex items-center justify-center">
              <Play className="w-5 h-5 text-primary-foreground ml-0.5" fill="currentColor" />
            </div>
          </div>
        )}
      </div>

      {/* Drag handle */}
      {!disabled && (
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="absolute top-2 left-2 z-10 p-1.5 rounded-md bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
          title="Drag to reorder"
        >
          <GripVertical className="h-4 w-4" />
        </button>
      )}

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-wrap items-center justify-center gap-1.5 p-2">
        <Button size="icon" variant="secondary" onClick={onMoveUp} title="Move up" disabled={disabled}>
          <ArrowUp className="h-4 w-4" />
        </Button>
        <Button size="icon" variant="secondary" onClick={onMoveDown} title="Move down" disabled={disabled}>
          <ArrowDown className="h-4 w-4" />
        </Button>
        <Button size="icon" variant="secondary" onClick={onEdit} title="Edit">
          <Edit className="h-4 w-4" />
        </Button>
        <Button size="icon" variant="secondary" onClick={onToggleVisibility} title={item.is_visible ? 'Hide' : 'Show'}>
          {item.is_visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </Button>
        <Button
          size="icon"
          variant="secondary"
          onClick={onToggleFeatured}
          title={item.is_featured ? 'Unfeature from homepage' : 'Feature on homepage'}
        >
          <Star className={`h-4 w-4 ${item.is_featured ? 'fill-yellow-400 text-yellow-400' : ''}`} />
        </Button>
        <Button size="icon" variant="destructive" onClick={onDelete} title="Delete">
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      {/* Info */}
      <div className="p-3">
        <div className="flex items-center gap-2 mb-1">
          {item.media_type === 'video' && (
            <span className="px-1.5 py-0.5 text-[10px] bg-primary/10 text-primary rounded uppercase">
              Video
            </span>
          )}
          <h3 className="font-medium text-foreground text-sm truncate">{item.title}</h3>
        </div>
        {item.collection && (
          <p className="text-xs text-muted-foreground truncate">
            {item.collection}
            {collectionCount > 1 && ` · ${collectionCount} photos`}
          </p>
        )}
      </div>

      {/* Badges */}
      {!item.is_visible && (
        <div className="absolute top-2 right-2 px-2 py-1 bg-muted text-muted-foreground text-xs rounded">
          Hidden
        </div>
      )}
      {item.is_cover && (
        <div className="absolute bottom-12 left-2 px-2 py-1 bg-primary text-primary-foreground text-[10px] uppercase tracking-wider rounded">
          Cover
        </div>
      )}
      {item.is_featured && (
        <div className="absolute bottom-12 right-2 px-2 py-1 bg-yellow-400/90 text-black text-[10px] uppercase tracking-wider rounded flex items-center gap-1">
          <Star className="h-3 w-3 fill-current" /> Featured
        </div>
      )}
    </div>
  );
}
import { useState, useCallback } from "react";

interface UploadResult {
  objectPath: string;
  name: string;
}

export function useImageUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const uploadImage = useCallback(async (file: File, endpoint: string): Promise<UploadResult | null> => {
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      alert("Only JPG, PNG, and WebP images are allowed.");
      return null;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("File size must be under 5MB.");
      return null;
    }

    setIsUploading(true);
    setProgress(10);

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: file.name,
          size: file.size,
          contentType: file.type,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to get upload URL");
      }

      const { uploadURL, objectPath } = await res.json();
      setProgress(40);

      const uploadRes = await fetch(uploadURL, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });

      if (!uploadRes.ok) {
        throw new Error("Failed to upload file to storage");
      }

      setProgress(100);
      return { objectPath, name: file.name };
    } catch (err) {
      console.error("Upload error:", err);
      alert(err instanceof Error ? err.message : "Upload failed");
      return null;
    } finally {
      setIsUploading(false);
      setProgress(0);
    }
  }, []);

  const uploadMultipleImages = useCallback(async (files: FileList | File[], endpoint: string): Promise<UploadResult[]> => {
    setIsUploading(true);
    const results: UploadResult[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setProgress(Math.round(((i) / files.length) * 100));
      const result = await uploadImage(file, endpoint);
      if (result) {
        results.push(result);
      }
    }

    setIsUploading(false);
    setProgress(0);
    return results;
  }, [uploadImage]);

  return { uploadImage, uploadMultipleImages, isUploading, progress };
}

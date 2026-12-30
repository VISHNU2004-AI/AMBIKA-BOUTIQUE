export async function compressImageIfNeeded(
  file: File,
  options?: { maxDimension?: number; maxSizeBytes?: number; quality?: number }
): Promise<File> {
  const maxDimension = options?.maxDimension ?? 1600;
  const maxSizeBytes = options?.maxSizeBytes ?? 500 * 1024;
  const quality = options?.quality ?? 0.85;

  if (
    file.size <= maxSizeBytes ||
    file.type === "image/gif" ||
    typeof document === "undefined"
  ) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new window.Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = Math.min(
        1,
        maxDimension / Math.max(img.width, img.height)
      );
      const targetWidth = Math.max(1, Math.round(img.width * scale));
      const targetHeight = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, targetWidth, targetHeight);
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

      const outputMime =
        file.type === "image/png" ? "image/png" : "image/jpeg";
      const ext = outputMime === "image/png" ? ".png" : ".jpg";

      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const cleanBase = file.name.replace(/\.[^.]+$/, "") || "upload";
          resolve(new File([blob], `${cleanBase}${ext}`, { type: outputMime }));
        },
        outputMime,
        outputMime === "image/png" ? undefined : quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export async function uploadPaymentImage(
  file: File,
  kind: "qr" | "screenshot"
): Promise<string> {
  const prepared = await compressImageIfNeeded(
    file,
    kind === "qr"
      ? { maxDimension: 1200, maxSizeBytes: 800 * 1024, quality: 0.95 }
      : { maxDimension: 1600, maxSizeBytes: 450 * 1024, quality: 0.85 }
  );

  const formData = new FormData();
  formData.append("file", prepared);
  formData.append("folder", "payments");

  const res = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.success || !data?.url) {
    throw new Error(data?.error || "Failed to upload image. Please try again.");
  }

  return data.url as string;
}

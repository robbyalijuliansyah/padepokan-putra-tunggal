/**
 * Kompresi foto otomatis di sisi browser sebelum diunggah.
 * Sangat membantu pemilik UMKM yang memotret langsung dari kamera HP (4–8 MB -> ~100–250 KB)
 * sehingga proses upload cepat bahkan lewat sinyal seluler.
 */
export async function compressImageForUpload(
  file: File,
  maxDimension = 1080,
  quality = 0.82
): Promise<File> {
  if (typeof window === "undefined") return file;
  if (!file.type.startsWith("image/")) return file;

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let width = img.naturalWidth || img.width;
      let height = img.naturalHeight || img.height;

      if (width > maxDimension || height > maxDimension) {
        if (width >= height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      const targetType =
        file.type === "image/png" && file.size < 250 * 1024
          ? "image/png"
          : "image/jpeg";

      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const ext = targetType === "image/png" ? "png" : "jpg";
          const baseName = file.name.replace(/\.[^.]+$/, "") || "foto-domba";
          resolve(
            new File([blob], `${baseName}.${ext}`, {
              type: targetType,
              lastModified: Date.now(),
            })
          );
        },
        targetType,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

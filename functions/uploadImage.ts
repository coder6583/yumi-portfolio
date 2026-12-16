export async function uploadImage(
  file: File,
  folder: "gallery" | "blog" | "site" = "gallery"
): Promise<string> {
  const res = await fetch(`/api/upload_image?folder=${folder}`, {
    method: "POST",
    headers: { "content-type": file.type },
    body: file,
  });
  if (!res.ok) throw new Error("アップロード失敗");
  const { url } = await res.json();
  return url;
}

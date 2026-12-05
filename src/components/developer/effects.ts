/** Browser-side effects the terminal engine asks for. Kept apart so the engine stays pure. */

export function openUrl(url: string): void {
  if (url.startsWith("mailto:")) {
    window.location.href = url;
    return;
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

export function download(file: string, fileName: string): void {
  const link = document.createElement("a");
  link.href = file;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

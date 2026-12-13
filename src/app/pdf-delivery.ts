// Helpers for getting a generated PDF onto the user's device.
//
// Desktop browsers and Android handle pdfMake's normal `.download()` fine.
// iOS Safari does not reliably honour programmatic blob downloads, so on iOS we:
//   1. open the native share sheet (Save to Files, Print, AirDrop, WhatsApp...) via the Web Share API
//   2. if sharing is unavailable or fails, open the PDF blob in a new tab
//   3. if the new tab is blocked, fall back to a programmatic link click

export function isIOS(): boolean {
  const ua = navigator.userAgent;
  const isClassicIOS = /iPad|iPhone|iPod/.test(ua);
  // iPadOS 13+ reports itself as a Mac, but has a touch screen.
  const isIPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return isClassicIOS || isIPadOS;
}

export type PdfDeliveryMethod = 'shared' | 'cancelled' | 'new-tab' | 'link-click';

export async function deliverPdfOnIOS(blob: Blob, filename: string): Promise<PdfDeliveryMethod> {
  const file = new File([blob], filename, { type: 'application/pdf' });

  // 1. Web Share API (needs HTTPS or localhost, and must run soon after a tap)
  if (
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({ files: [file], title: filename });
      return 'shared';
    } catch (err) {
      // The user closed the share sheet on purpose: nothing more to do.
      if ((err as DOMException)?.name === 'AbortError') {
        return 'cancelled';
      }
      // Any other error: fall through to the new-tab fallback.
    }
  }

  // 2. Open the PDF blob in a new tab
  const url = URL.createObjectURL(blob);
  const revokeLater = () => setTimeout(() => URL.revokeObjectURL(url), 60_000);

  const tab = window.open(url, '_blank');
  if (tab) {
    revokeLater();
    return 'new-tab';
  }

  // 3. Popup was blocked: try a link click with the download attribute
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  revokeLater();
  return 'link-click';
}

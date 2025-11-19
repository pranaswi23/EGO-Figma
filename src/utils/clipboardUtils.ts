/**
 * Copy text to clipboard with fallback for environments where Clipboard API is blocked
 * @param text - The text to copy
 * @returns Promise that resolves to true if successful, false otherwise
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  // Try modern clipboard API first (only in secure contexts)
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      // Silently fall through to fallback method
      // This is expected in iframes and restricted contexts
    }
  }
  
  // Fallback method using deprecated execCommand
  // This works even when Clipboard API is blocked
  try {
    // Create a temporary textarea element
    const textArea = document.createElement('textarea');
    textArea.value = text;
    
    // Make it invisible and positioned off-screen
    textArea.style.position = 'absolute';
    textArea.style.left = '-9999px';
    textArea.style.top = '-9999px';
    textArea.style.opacity = '0';
    textArea.style.pointerEvents = 'none';
    textArea.setAttribute('readonly', '');
    textArea.setAttribute('aria-hidden', 'true');
    textArea.setAttribute('tabindex', '-1');
    
    document.body.appendChild(textArea);
    
    // iOS Safari requires a specific approach
    if (navigator.userAgent.match(/ipad|iphone/i)) {
      const range = document.createRange();
      range.selectNodeContents(textArea);
      const selection = window.getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(range);
      }
      textArea.setSelectionRange(0, 999999);
    } else {
      // Standard selection
      textArea.select();
      textArea.setSelectionRange(0, 999999);
    }
    
    // Try to copy using execCommand
    let successful = false;
    try {
      successful = document.execCommand('copy');
    } catch (execErr) {
      successful = false;
    }
    
    // Clean up
    document.body.removeChild(textArea);
    
    return successful;
  } catch (err) {
    // Only log if debugging
    // console.error('All clipboard methods failed:', err);
    return false;
  }
}

/**
 * Copy text to clipboard and show a toast notification
 * @param text - The text to copy
 * @param successMessage - Message to show on success
 * @param errorMessage - Message to show on error
 * @param toast - Toast function from sonner
 */
export async function copyWithToast(
  text: string,
  successMessage: string,
  errorMessage: string,
  toast: any
): Promise<void> {
  const success = await copyToClipboard(text);
  
  if (success) {
    toast.success(successMessage);
  } else {
    toast.error(errorMessage);
  }
}

/**
 * Alternative copy method that prompts user to manually copy
 * Use this as an absolute last resort fallback
 * @param text - The text to copy
 * @param label - Label for the text (e.g., "SKU")
 */
export function promptToCopy(text: string, label: string = "Text"): void {
  // Create a modal-like prompt
  const message = `${label}: ${text}\n\nPress Ctrl+C (or Cmd+C on Mac) to copy`;
  
  // Use browser's native prompt which allows text selection
  window.prompt(message, text);
}

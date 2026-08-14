import { useState } from "react";

export default function ShareButton({ title, text, url }) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch {
        // המשתמש ביטל את השיתוף
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url ? `${text}\n${url}` : text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("העתק את הטקסט:", url ? `${text}\n${url}` : text);
    }
  };

  return (
    <button type="button" className="btn secondary small" onClick={handleShare}>
      {copied ? "הועתק ✓" : "שיתוף"}
    </button>
  );
}

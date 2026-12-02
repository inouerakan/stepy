export function stripHtmlToSpeechText(html = '') {
  if (!html) return '';
  // Replace cloze {{text}} with just the inner text or "blank"
  let cleaned = html.replace(/\{\{([^}]+)\}\}/g, '$1');
  // Replace data-latex spans with readable spoken symbols
  cleaned = cleaned.replace(/<span[^>]*data-latex="([^"]*)"[^>]*>.*?<\/span>/g, (_, latex) => {
    return latex
      .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1 over $2')
      .replace(/\\sqrt\{([^}]*)\}/g, 'square root of $1')
      .replace(/\\theta/g, 'theta')
      .replace(/\^\\circ/g, ' degrees')
      .replace(/\\sin/g, 'sin')
      .replace(/\\cos/g, 'cos')
      .replace(/\\tan/g, 'tan')
      .replace(/[\\{}]/g, ' ');
  });

  if (typeof document !== 'undefined') {
    const div = document.createElement('div');
    div.innerHTML = cleaned;
    return (div.textContent || div.innerText || '').replace(/\s+/g, ' ').trim();
  }
  return cleaned.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function speakText(htmlOrText, lang = 'id-ID') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const text = stripHtmlToSpeechText(htmlOrText);
  if (!text) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.96;
  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

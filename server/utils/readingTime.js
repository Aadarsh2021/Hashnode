const calculateReadingTime = (markdownText) => {
  if (!markdownText) return 1;
  
  // Strip code blocks and markdown syntax for word count
  const cleanText = markdownText
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`.*?`/g, '')
    .replace(/[#*_[\]()~>]/g, ' ')
    .trim();

  const words = cleanText.split(/\s+/).filter(Boolean).length;
  const minutes = Math.ceil(words / 200);
  return Math.max(1, minutes);
};

const generateExcerpt = (markdownText, maxLength = 220) => {
  if (!markdownText) return '';

  const clean = markdownText
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`.*?`/g, '')
    .replace(/!\[.*?\]\(.*?\)/g, '')
    .replace(/\[([^\]]+)\]\(.*?\)/g, '$1')
    .replace(/[#*_~>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (clean.length <= maxLength) return clean;
  return clean.slice(0, maxLength).trim() + '...';
};

module.exports = {
  calculateReadingTime,
  generateExcerpt,
};

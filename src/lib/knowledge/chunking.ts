/** Paragraph-preserving chunks for rights-cleared text; caller records provenance. */
export function chunkText(text: string, maxLength = 1600) {
  if (maxLength < 100 || maxLength > 10000)
    throw new Error("Invalid chunk size");
  const chunks: string[] = [];
  let current = "";
  for (const p of text
    .split(/\n\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean)) {
    if (current && current.length + p.length + 2 > maxLength) {
      chunks.push(current);
      current = "";
    }
    if (p.length > maxLength) {
      for (let i = 0; i < p.length; i += maxLength)
        chunks.push(p.slice(i, i + maxLength));
    } else current = current ? `${current}\n\n${p}` : p;
  }
  if (current) chunks.push(current);
  return chunks;
}

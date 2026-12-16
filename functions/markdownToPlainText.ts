// Turns Markdown into plain text, for short previews like the blog list.
export function markdownToPlainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ") // code blocks
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ") // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links → their text
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "") // headings, quotes, lists
    .replace(/^\s*([-*_]\s*){3,}$/gm, " ") // dividers
    .replace(/(\*\*|__|\*|_|~~|`)(.+?)\1/g, "$2") // bold, italic, strike, code
    .replace(/\s+/g, " ")
    .trim();
}

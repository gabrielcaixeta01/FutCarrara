/** Iniciais pro avatar sem foto: primeira letra de até duas palavras, em caixa alta. */
export function initialsOf(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => Array.from(w)[0].toUpperCase())
    .join('');
}

/** Índice estável (0..count-1) derivado do nome: mesmo nome, mesma cor. */
export function colorIndexOf(name: string, count: number): number {
  let h = 0;
  for (const ch of name.trim().toLowerCase()) {
    h = (h * 31 + (ch.codePointAt(0) ?? 0)) >>> 0;
  }
  return h % count;
}

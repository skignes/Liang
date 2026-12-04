const CJK_RE = /[\u3400-\u9fff]/

export function hasCjk(s: string): boolean {
  return CJK_RE.test(s)
}

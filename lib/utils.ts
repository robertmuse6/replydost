import { type ClassValue, clsx } from "clsx";

// Tailwind class merging utility (install clsx: npm i clsx)
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

// Check if a comment text matches a trigger keyword
export function matchesKeyword(
  commentText: string,
  keyword: string,
  mode: "exact" | "contains"
): boolean {
  const normalizedComment = commentText.toLowerCase().trim();
  const normalizedKeyword = keyword.toLowerCase().trim();

  if (mode === "exact") {
    // Match whole word only — "LINK" matches "link" but not "I think the link is cool"
    const words = normalizedComment.split(/\s+/);
    return words.includes(normalizedKeyword);
  } else {
    // Contains mode — keyword appears anywhere in the comment
    return normalizedComment.includes(normalizedKeyword);
  }
}

// Replace {name} variable in DM template
export function buildDmMessage(
  template: string,
  commenterName: string,
  includeUrl?: string | null,
  appendFooter?: boolean
): string {
  let message = template.replace(/\{name\}/g, commenterName);

  if (includeUrl) {
    message = `${message}\n\n${includeUrl}`;
  }

  if (appendFooter) {
    message = `${message}\n\n✨ Sent via ReplyDost — Free DM automation for creators → ai-transformations.org/replydost`;
  }

  return message;
}

// Format large numbers for display (5000 → 5K, 1200000 → 1.2M)
export function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

// Assign A/B test variant deterministically based on user creation time
export function assignTestVariant(): "A" | "B" | "C" | "D" {
  const variants: Array<"A" | "B" | "C" | "D"> = ["A", "B", "C", "D"];
  return variants[Math.floor(Math.random() * variants.length)];
}

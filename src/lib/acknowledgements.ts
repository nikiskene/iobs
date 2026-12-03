export interface AcknowledgementNomination {
  id: string;
  company_name: string;
  website: string | null;
  image_url: string;
  description: string;
  preview?: string;
  ray: string;
  principles: Record<string, string>;
  created_at: string;
  upvotes: number;
  downvotes: number;
  my_vote: number;
  is_visible?: boolean;
}
export function safeWebUrl(value: string): string | undefined {
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined; } catch { return undefined; }
}

export const PREVIEW_MAX_LENGTH = 240;
export const acknowledgementPreview = (item: Pick<AcknowledgementNomination, 'preview'|'description'>) => item.preview?.trim() || item.description;

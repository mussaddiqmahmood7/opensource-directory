import { revalidatePath, revalidateTag } from 'next/cache';

export function revalidatePublishedDirectory(slug: string) {
  revalidateTag('browse-stats', 'max');
  revalidatePath('/');
  revalidatePath('/browse');
  revalidatePath('/sitemap.xml');
  revalidatePath(`/tools/${slug}`);
  revalidatePath('/category/[category]', 'page');
  revalidatePath('/alternative/[slug]', 'page');
  revalidatePath('/license/[license]', 'page');
  revalidatePath('/popularity/[popularity]', 'page');
}

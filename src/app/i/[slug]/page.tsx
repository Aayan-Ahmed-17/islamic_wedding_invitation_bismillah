import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isAdminAuthenticated } from '@/lib/auth';
import { fetchPublicWeddingBySlug } from '@/lib/sheets';
import ExpiredKeepsake from '@/components/guest/ExpiredKeepsake';
import InvitationExperience from '@/components/guest/InvitationExperience';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const result = await fetchPublicWeddingBySlug(slug, false);
    if (!result.found) {
      return { title: 'Wedding Invitation' };
    }
    const couple = result.payload.expired
      ? `${result.payload.bride_name} & ${result.payload.groom_name}`
      : `${result.payload.wedding.bride_name} & ${result.payload.wedding.groom_name}`;
    return {
      title: `${couple} — Nikah & Walima Invitation`,
      description: 'You are warmly invited to celebrate our blessed union. Bismillah.',
    };
  } catch {
    return { title: 'Wedding Invitation' };
  }
}

export default async function PublicInvitationPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const query = await searchParams;

  // Draft previews only work when the request carries a valid HTTP-only Admin session cookie
  let allowDraftPreview = false;
  if (query.preview === '1') {
    try {
      allowDraftPreview = await isAdminAuthenticated();
    } catch {
      allowDraftPreview = false;
    }
  }

  const result = await fetchPublicWeddingBySlug(slug, allowDraftPreview);
  if (!result.found) {
    notFound();
  }

  if (result.payload.expired) {
    return <ExpiredKeepsake data={result.payload} />;
  }

  return <InvitationExperience wedding={result.payload.wedding} />;
}

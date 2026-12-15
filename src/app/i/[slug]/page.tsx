import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isAdminAuthenticated } from '@/lib/auth';
import { fetchPublicWeddingBySlug } from '@/lib/sheets';
import { fetchPublicEventBySlug, isEventsBridgeConfigured } from '@/lib/events-sheets';
import ExpiredKeepsake from '@/components/guest/ExpiredKeepsake';
import InvitationExperience from '@/components/guest/InvitationExperience';
import MehfilExpiredKeepsake from '@/components/mehfil/MehfilExpiredKeepsake';
import MehfilExperience from '@/components/mehfil/MehfilExperience';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

async function resolveUnifiedInvitation(slug: string, allowDraftPreview: boolean) {
  const hasWeddings = Boolean(
    process.env.APPS_SCRIPT_URL?.trim() && process.env.APPS_SCRIPT_SECRET?.trim(),
  );
  const hasEvents = isEventsBridgeConfigured();

  const [weddingRes, eventRes] = await Promise.allSettled([
    hasWeddings ? fetchPublicWeddingBySlug(slug, allowDraftPreview) : Promise.resolve({ found: false as const }),
    hasEvents ? fetchPublicEventBySlug(slug, allowDraftPreview) : Promise.resolve({ found: false as const }),
  ]);

  if (weddingRes.status === 'fulfilled' && weddingRes.value.found) {
    return { kind: 'wedding' as const, result: weddingRes.value };
  }
  if (eventRes.status === 'fulfilled' && eventRes.value.found) {
    return { kind: 'event' as const, result: eventRes.value };
  }
  return null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const resolved = await resolveUnifiedInvitation(slug, false);
    if (!resolved) {
      return { title: 'Digital Invitation' };
    }
    if (resolved.kind === 'wedding') {
      const p = resolved.result.payload;
      const couple = p.expired
        ? `${p.bride_name} & ${p.groom_name}`
        : `${p.wedding.bride_name} & ${p.wedding.groom_name}`;
      return {
        title: `${couple} — Nikah & Walima Invitation`,
        description: 'You are warmly invited to celebrate our blessed union. Bismillah.',
      };
    }
    const ep = resolved.result.payload;
    const title = ep.expired ? ep.event_title : ep.event.event_title;
    const bride = ep.expired ? ep.bride_name : ep.event.bride_name;
    const groom = ep.expired ? ep.groom_name : ep.event.groom_name;
    const couple = [bride, groom].map((s) => (s || '').trim()).filter(Boolean).join(' & ');
    return {
      title: couple ? `${title} (${couple}) — Sacred Gathering Invitation` : `${title} — Sacred Gathering Invitation`,
      description: 'Bismillah. You are warmly invited to join this blessed Mehfil-e-Naat & Bayan.',
    };
  } catch {
    return { title: 'Digital Invitation' };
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

  const resolved = await resolveUnifiedInvitation(slug, allowDraftPreview);
  if (!resolved) {
    notFound();
  }

  if (resolved.kind === 'wedding') {
    if (resolved.result.payload.expired) {
      return <ExpiredKeepsake data={resolved.result.payload} />;
    }
    return <InvitationExperience wedding={resolved.result.payload.wedding} />;
  }

  if (resolved.result.payload.expired) {
    return <MehfilExpiredKeepsake data={resolved.result.payload} />;
  }

  return <MehfilExperience event={resolved.result.payload.event} />;
}

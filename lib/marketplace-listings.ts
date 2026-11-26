import type { MarketplaceProfile } from "@prisma/client";
import prisma from "@/lib/prisma";

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .filter((entry): entry is string => typeof entry === "string")
      .map((entry) => entry.trim())
      .filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean);
  }
  return [];
}

interface ListingUser {
  name: string | null;
  email: string | null;
}

/**
 * Keeps the three public marketplace directories (Staff, Provider, Sponsor)
 * in sync with the user's MarketplaceProfile role flags.
 *
 * Unlisting never deletes a record because recruitment requests reference it;
 * the listing is simply hidden from the marketplace.
 */
export async function syncMarketplaceListings(profile: MarketplaceProfile, user: ListingUser) {
  const userId = profile.userId;

  // ── Talent (Staff) ────────────────────────────────────────────────────────
  if (profile.listAsTalent) {
    const data = {
      name: user.name?.trim() || "Talent EventFlow",
      role: profile.headline?.trim() || "Talent",
      email: user.email,
      isAvailable: !profile.availabilityStatus
        ? true
        : /^avail/i.test(profile.availabilityStatus),
      hourlyRate: profile.hourlyRate ?? null,
      experience:
        profile.experienceYears && profile.experienceYears > 0
          ? `${profile.experienceYears} an${profile.experienceYears > 1 ? "s" : ""} d'expérience`
          : null,
      skills: toStringArray(profile.skills),
      portfolioUrl: toStringArray(profile.portfolioUrls)[0] ?? null,
      eventId: null,
    };

    await prisma.staff.upsert({
      where: { userId },
      update: data,
      create: { ...data, userId },
    });
  } else {
    await prisma.staff.updateMany({ where: { userId }, data: { isAvailable: false } });
  }

  // ── Provider ─────────────────────────────────────────────────────────────
  if (profile.listAsProvider) {
    const pricing =
      (profile.hourlyRate ?? 0) > 0
        ? "HOURLY"
        : (profile.dailyRate ?? 0) > 0
          ? "DAILY"
          : (profile.projectRate ?? 0) > 0
            ? "PROJECT"
            : null;

    const data = {
      name: profile.companyName?.trim() || user.name?.trim() || "Prestataire EventFlow",
      description: profile.bio?.trim() || profile.headline?.trim() || null,
      serviceType: toStringArray(profile.servicesOffered),
      email: user.email,
      pricing,
      minBudget: profile.hourlyRate ?? profile.projectRate ?? profile.dailyRate ?? null,
      maxBudget: profile.dailyRate ?? profile.projectRate ?? profile.hourlyRate ?? null,
      certifications: toStringArray(profile.certifications),
      isListed: true,
      eventId: null,
    };

    await prisma.provider.upsert({
      where: { userId },
      update: data,
      create: { ...data, userId },
    });
  } else {
    await prisma.provider.updateMany({ where: { userId }, data: { isListed: false } });
  }

  // ── Sponsor ──────────────────────────────────────────────────────────────
  if (profile.listAsSponsor) {
    const interests = toStringArray(profile.sponsorshipInterests);
    const industry = profile.industry?.trim() || null;

    const data = {
      name: profile.companyName?.trim() || user.name?.trim() || "Sponsor EventFlow",
      company: profile.companyName?.trim() || null,
      description: profile.bio?.trim() || profile.headline?.trim() || null,
      email: user.email,
      level: interests[0] ?? null,
      logoUrl: profile.profilePictureUrl ?? null,
      website: profile.companyWebsite?.trim() || null,
      industry,
      industries: industry ? [industry] : [],
      budgetRange:
        profile.minSponsorshipAmount && profile.minSponsorshipAmount > 0
          ? `${profile.minSponsorshipAmount} ${profile.currency || "EUR"}`
          : null,
      isListed: true,
      eventId: null,
    };

    await prisma.sponsor.upsert({
      where: { userId },
      update: data,
      create: { ...data, userId },
    });
  } else {
    await prisma.sponsor.updateMany({ where: { userId }, data: { isListed: false } });
  }
}

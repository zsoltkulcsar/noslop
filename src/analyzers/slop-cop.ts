import type { RawSlopCopExtract, SlopCopResult, SlopCopSignal } from "../types.js";

export const TEMPLATED_DISPLAY_FONTS = ["space grotesk", "instrument serif", "geist", "syne", "fraunces"] as const;

export function evaluateSlopCop(raw: RawSlopCopExtract): SlopCopResult {
  const signals: SlopCopSignal[] = [];
  function signal(id: SlopCopSignal["id"], flagged: boolean, detail: string, evidence?: string | number) {
    signals.push({ id, flagged, detail, ...(flagged && evidence != null ? { evidence: String(evidence) } : {}) });
  }

  signal("templated_fonts", raw.templatedFontsFound.length > 0, "Common templated typeface", raw.templatedFontsFound.join(", "));
  signal("hero_font_mix", Boolean(raw.heroFontMixEvidence), "Contrasting type or color within the headline", raw.heroFontMixEvidence);
  signal("purple_accent", Boolean(raw.purpleAccentEvidence), "Purple link or action color", raw.purpleAccentEvidence);
  signal("gradients", Boolean(raw.gradientHeroEvidence), "Gradient background or headline", raw.gradientHeroEvidence);
  signal("accent_stripe", raw.accentStripeCount > 0, "Thin colored card edges", raw.accentStripeCount);
  signal("glassmorphism", raw.glassmorphismCount > 0, "Translucent panels with backdrop blur", raw.glassmorphismCount);
  signal("colored_glow", raw.coloredGlowCount > 0, "Saturated shadow glow", raw.coloredGlowCount);
  signal("emoji_nav", raw.emojiNavSamples.length > 0, "Emoji in navigation labels", raw.emojiNavSamples.join(", "));
  signal("centered_inter", raw.centeredInterMatch, "Centered headline in Inter or a generic sans serif");
  signal("perma_dark", raw.permaDarkMatch, "Muted grey text on a dark canvas");
  signal("numbered_steps", raw.numberedStepsCount > 0, "Numbered step sequence", raw.numberedStepsCount);
  signal("stat_banner", raw.statBannerCount > 0, "Prominent row of statistics", raw.statBannerCount);
  signal("headline_badge", Boolean(raw.headlineBadgeText), "Badge above the headline", raw.headlineBadgeText);
  signal("faq", raw.faqAccordionCount >= 3, "Three or more accordion questions", raw.faqAccordionCount);

  const flaggedCount = signals.filter((s) => s.flagged).length;
  return {
    slopScore: Math.round((100 * flaggedCount) / 14),
    flaggedCount,
    totalPatterns: 14,
    severityTier: flaggedCount === 0 ? "none" : flaggedCount <= 2 ? "low" : flaggedCount <= 4 ? "medium" : "high",
    signals,
  };
}

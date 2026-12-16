import { describe, expect, it } from "vitest";
import { loadAllBreaks } from "./content";
import {
  isTaxRelevantText,
  matchImpactedBreaks,
  parseITDLatestNewsHtml,
  parseRssItems,
  parseSecondaryRssHeadlines,
} from "./rss-sync";

describe("Official CBDT & PIB RSS Sync Parser & Impact Classifier", () => {
  it("parses official RSS XML items and links impacted tax break slugs", () => {
    const breaks = loadAllBreaks();
    const sampleRss = `<?xml version="1.0" encoding="UTF-8"?>
      <rss version="2.0">
        <channel>
          <title>Income Tax Notifications</title>
          <item>
            <title><![CDATA[Notification No. 18/2026: Extension of due date for ITR filing and Form 10-IEA under Section 44ADA]]></title>
            <link>https://www.incometaxindia.gov.in/communications/notification/notification-18-2026.pdf</link>
            <description><![CDATA[CBDT extends ITR filing due date and clarifies Section 58 / 44ADA presumptive profession compliance and Section 80C limits.]]></description>
            <pubDate>Tue, 08 Dec 2026 10:00:00 GMT</pubDate>
          </item>
        </channel>
      </rss>`;

    const parsed = parseRssItems(sampleRss, "Notification", breaks);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].category).toBe("Notification");
    expect(parsed[0].published_date).toBe("2026-12-08");
    expect(parsed[0].reference_no).toContain("18/2026");
    expect(parsed[0].requires_rule_review).toBe(true);
    expect(parsed[0].impacted_slugs).toContain("presumptive-profession-44ada");
  });

  it("filters general PIB press releases to direct-tax / MSME / startup items", () => {
    const breaks = loadAllBreaks();
    const pibXml = `<rss><channel>
      <item><title>PM inaugurates highway bridge in Assam</title><link>https://pib.gov.in/PressReleaseIframePage.aspx?PRID=1</link></item>
      <item><title>CBDT clarifies Section 43B(h) MSME payment rules and 80JJAA compliance</title><link>https://pib.gov.in/PressReleaseIframePage.aspx?PRID=2</link></item>
    </channel></rss>`;

    expect(isTaxRelevantText("PM inaugurates highway bridge")).toBe(false);
    const parsed = parseRssItems(pibXml, "Press Release", breaks, true);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].impacted_slugs).toContain("msme-timely-payment-43bh");
    expect(parsed[0].impacted_slugs).toContain("additional-employment-80jjaa");
  });

  it("matches impacted breaks from section references cleanly", () => {
    const breaks = loadAllBreaks();
    const res = matchImpactedBreaks(
      "Clarification on Section 112A equity LTCG exemption and Section 80D health insurance.",
      breaks
    );
    expect(res.requiresRuleReview).toBe(true);
    expect(res.impactedSlugs).toContain("ltcg-equity-exemption-112a");
    expect(res.impactedSlugs).toContain("health-insurance-self-80d");
  });

  it("avoids false positives on 2-digit dates/GSR numbers while matching PPF/SSA", () => {
    const breaks = loadAllBreaks();
    const gsrRes = matchImpactedBreaks(
      "Notification No. 166/2026 G.S.R. 1046(E) Corrigendum to G.S.R. 1011(E) dated 27.11.2026",
      breaks
    );
    expect(gsrRes.impactedSlugs).toEqual([]);

    const ppfRes = matchImpactedBreaks(
      "Notification No. 163/2026 review of account holders of NSS Fund (PPF Accounts and SSA)",
      breaks
    );
    expect(ppfRes.impactedSlugs).toContain("ppf-public-provident-fund");
    expect(ppfRes.impactedSlugs).toContain("sukanya-samriddhi-yojana");
  });

  it("extracts notice date from e-Filing Latest News HTML context", () => {
    const breaks = loadAllBreaks();
    const html = `
      <div class="news-row">
        <span>14-12-2026</span>
        <a href="/iec/foportal/news/cbd-ext-2026">CBDT Notification regarding ITR-1 due date extension for FY 2026-27</a>
      </div>
    `;
    const items = parseITDLatestNewsHtml(
      html,
      "https://www.incometax.gov.in",
      "Notification",
      breaks
    );
    expect(items).toHaveLength(1);
    expect(items[0].published_date).toBe("2026-12-14");
    expect(items[0].requires_rule_review).toBe(true);
  });

  it("avoids false positives on rough diamond circulars and detects Amendment Rules + secondary feeds", () => {
    const breaks = loadAllBreaks();
    const diamond = matchImpactedBreaks(
      "Circular No. 5/2026: Clarification on the safe harbour rules for sale of rough diamonds in special notified zones",
      breaks
    );
    expect(diamond.impactedSlugs).not.toContain("notified-nabard-bonds");
    expect(diamond.impactedSlugs).not.toContain(
      "specified-income-from-a-notified-international-sporting-event"
    );

    const rules167 = matchImpactedBreaks(
      "Notification No. 167/2026 : Income tax (Twelfth Amendment) Rules, 2026",
      breaks
    );
    expect(rules167.requiresRuleReview).toBe(true);

    const secondaryXml = `<rss><channel>
      <item>
        <title>CBDT extends ITR filing due date for FY 2026-27</title>
        <link>https://example.com/news/itr-ext</link>
        <pubDate>Tue, 15 Dec 2026 08:00:00 GMT</pubDate>
        <source>Economic Times</source>
      </item>
    </channel></rss>`;
    const sec = parseSecondaryRssHeadlines(secondaryXml, "Google News");
    expect(sec).toHaveLength(1);
    expect(sec[0].source).toBe("Economic Times");
  });
});

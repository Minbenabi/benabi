import { describe, expect, it } from "vitest";
import { apaCitation, isSafeUrl, parseBody, researchIssues, slugify, InquirySchema } from "./model";

const base = { authors: ["Abdul Muhaimin bin Abirerah"], year: "2024", title: "Tajuk Kajian", venue: "Universiti Teknologi Malaysia", doi: "", url: "", status: "published" as const };

describe("apaCitation", () => {
  it("formats a published single-author work", () => {
    expect(apaCitation(base)).toBe("Abdul Muhaimin bin Abirerah (2024). Tajuk Kajian. Universiti Teknologi Malaysia.");
  });
  it("labels unpublished work by status and never invents a year", () => {
    expect(apaCitation({ ...base, status: "proposed", year: "" })).toBe(
      "Abdul Muhaimin bin Abirerah (n.d.). Tajuk Kajian [Proposed research]. Universiti Teknologi Malaysia.",
    );
  });
  it("never presents a completed thesis as published", () => {
    expect(apaCitation({ ...base, status: "completed" })).toContain("[Completed, unpublished]");
  });
  it("uses DOI link and 'in press' for accepted work", () => {
    expect(apaCitation({ ...base, status: "accepted", doi: "10.1234/abc" })).toContain("(in press)");
    expect(apaCitation({ ...base, doi: "10.1234/abc" })).toMatch(/https:\/\/doi\.org\/10\.1234\/abc$/);
  });
  it("joins multiple authors with ampersand", () => {
    expect(apaCitation({ ...base, authors: ["A", "B", "C"] })).toMatch(/^A, B, & C \(/);
  });
});

describe("researchIssues", () => {
  it("rejects a DOI on unpublished work and malformed DOIs", () => {
    expect(researchIssues({ title: "x", status: "ongoing", doi: "10.1234/abc", url: "", year: "" })).toHaveLength(1);
    expect(researchIssues({ title: "x", status: "published", doi: "doi:abc", url: "", year: "" })).toHaveLength(1);
    expect(researchIssues({ title: "x", status: "published", doi: "10.1234/abc", url: "", year: "2024" })).toHaveLength(0);
  });
  it("requires https links and 4-digit years", () => {
    expect(researchIssues({ title: "x", status: "ongoing", doi: "", url: "http://a.b", year: "24" })).toHaveLength(2);
  });
});

describe("helpers", () => {
  it("slugify strips accents and punctuation", () => {
    expect(slugify("Adab Digital: Remaja & AI — Bahagian 1")).toBe("adab-digital-remaja-ai-bahagian-1");
  });
  it("isSafeUrl only allows https", () => {
    expect(isSafeUrl("https://orcid.org/0000")).toBe(true);
    expect(isSafeUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeUrl("http://x.y")).toBe(false);
  });
  it("parseBody splits paragraphs, headings and quotes", () => {
    expect(parseBody("Satu\n\n## Dua\n\n> Tiga\n> empat").map((b) => b.kind)).toEqual(["p", "h2", "quote"]);
  });
  it("InquirySchema rejects missing consent and filled honeypot", () => {
    const ok = { type: "research", name: "Ali", email: "a@b.my", subject: "Kolaborasi", message: "x".repeat(25), consent: true };
    expect(InquirySchema.safeParse(ok).success).toBe(true);
    expect(InquirySchema.safeParse({ ...ok, consent: false }).success).toBe(false);
    expect(InquirySchema.safeParse({ ...ok, website: "spam" }).success).toBe(false);
  });
});

/** Typed readers for the two people configs. Edit the JSON files, not this file. */
import mentorsJudgesData from "./mentors-judges.json";
import organizersData from "./organizers.json";

export interface PersonCard {
  name: string;
  title: string;
  bio?: string;
  linkedin?: string;
  /** Optional image path under /public, e.g. "/people/asha.jpg". */
  photo?: string;
}

const clean = (list: unknown): PersonCard[] =>
  (Array.isArray(list) ? list : []).filter((p): p is PersonCard => !!p && typeof p.name === "string" && p.name.trim() !== "");

export const mentorsJudges: PersonCard[] = clean((mentorsJudgesData as { people: unknown }).people);
export const organizers: PersonCard[] = clean((organizersData as { people: unknown }).people);

/** Only https LinkedIn links are rendered. */
export const safeLinkedIn = (url?: string) => (url && /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\//i.test(url.trim()) ? url.trim() : null);

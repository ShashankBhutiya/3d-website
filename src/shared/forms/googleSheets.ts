export type SheetForm = "Sponsor" | "CommitteeVolunteer" | "Participant";

const ENDPOINT = (import.meta.env.VITE_GOOGLE_SHEETS_ENDPOINT as string | undefined)?.trim() ?? "";

export async function submitToGoogleSheet(form: SheetForm, data: Record<string, unknown>) {
  if (!ENDPOINT) throw new Error("Google Sheets endpoint is not configured yet.");
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ form, data }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.ok === false) throw new Error(result.message ?? "Could not save your response.");
  return result;
}

export const APP_NAME = "EaseMyLeads";

export const TEAM = ["Harish Parihar", "Sandhya", "Neha", "Bhavesh", "Anmol"] as const;

/** Days to wait after each touch before the next one is due. After touch 5 the lead goes to Nurture. */
export const FOLLOW_UP_WAIT_DAYS = [2, 2, 3, 3, 3] as const;

/** Inboxes offered under "Send from". Replace with your real sending addresses. */
export const SENDING_INBOXES = ["[inbox-1]", "[inbox-2]", "[inbox-3]"] as const;

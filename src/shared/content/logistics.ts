/**
 * Food & stay FAQ. EDIT THIS FILE ONLY: the home FAQ section renders it.
 *
 * Every `a` below is PLACEHOLDER copy until the organisers confirm the plan.
 * The only confirmed fact: Yugma does not book or pay for stay (see travel.facts in event.ts).
 * Search the file for TODO to find every line to review.
 */
export interface LogisticsItem {
  q: string;
  a: string;
}

export const logistics: { title: string; items: LogisticsItem[] } = {
  title: "Food & stay",
  items: [
    {
      q: "Is food provided during the finale?",
      // TODO(organisers): confirm what is provided (meals, snacks, coffee) and for how many meals.
      a: "To be confirmed. We will announce what meals and refreshments are provided for the 36 hours before the finale.",
    },
    {
      q: "Do you provide accommodation?",
      // TODO(organisers): confirm. Today's confirmed position (travel page) is that stay is not booked or paid for by Yugma.
      a: "Yugma does not book or pay for accommodation. If this changes we will say so here. Coming from another city? You can find people to travel with at yugmahack.xyz/travel.",
    },
    {
      q: "Where do we sleep during the 36 hours?",
      // TODO(organisers): confirm whether rest areas exist at the venue.
      a: "To be confirmed once the venue is announced. We will share rest-area details with the reporting instructions.",
    },
    {
      q: "What should I bring?",
      // TODO(organisers): edit the list.
      a: "Your laptop and charger, a valid photo ID, and anything you need to build. A full checklist will follow with the reporting details.",
    },
  ],
};

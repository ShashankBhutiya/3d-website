import { useEffect } from "react";
import { sponsorPage } from "../shared/content/site";
import { useFontStylesheet } from "../shared/hooks";
import { Footer, SkylineFallback } from "../city/sections/Chrome";
import { PageBar } from "../city/sections/PageBar";
import { Sponsor } from "../city/sections/Sponsor";
import "../city/city.css";
import "../rules/rules.css";
import "./sponsor.css";
import "../mobile.css";

/* /sponsor: the pitch and the enquiry form. Copy: `sponsorship` in shared/content/event.ts. */

const FONTS =
  "https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=JetBrains+Mono:wght@400;500&family=Onest:wght@400;500;600&display=swap";

export default function SponsorPage() {
  useFontStylesheet(FONTS);
  useEffect(() => {
    document.title = sponsorPage.title;
  }, []);
  return (
    <div className="cy cy-rules">
      <PageBar links={[]} />
      <main className="cy-sponsor-page">
        <div className="cy-rules-hero__sky" aria-hidden>
          <SkylineFallback />
        </div>
        <Sponsor />
      </main>
      <Footer />
    </div>
  );
}

import { lazy, Suspense, useEffect, useLayoutEffect } from "react";
import { Link, Navigate, Route, Routes, useLocation, useParams } from "react-router";
import { Analytics } from "@vercel/analytics/react";
import { beginLoader, endLoader } from "./shared/loader/gate";
import { useLoaderPhase, useLoaderRun } from "./shared/loader/useLoader";
import { spiralFor } from "./shared/loader/shuffle";
import { SpiralLoader } from "./shared/loader/SpiralLoader";
import { MOVED_SECTIONS } from "./shared/content/site";
import { partnerFor } from "./shared/content/communityPartners.js";
import { rememberPartner } from "./shared/partnerRef";

// Each design version is its own chunk: visiting one never downloads the other's code or CSS.
const CyberversePage = lazy(() => import("./versions/cyberverse/CyberversePage"));
const DigitalFrontierPage = lazy(() => import("./versions/digital-frontier/DigitalFrontierPage"));
const DesignPreviewPage = lazy(() => import("./preview/DesignPreviewPage"));
const SitePage = lazy(() => import("./site/SitePage"));
const CityPage = lazy(() => import("./city/CityPage"));
const RulesPage = lazy(() => import("./rules/RulesPage"));
const PolicyPage = lazy(() => import("./policies/PolicyPage"));
const TravelPage = lazy(() => import("./travel/TravelPage"));
const JoinPage = lazy(() => import("./join/JoinPage"));
const CriteriaPage = lazy(() => import("./criteria/CriteriaPage"));
const SponsorPage = lazy(() => import("./sponsor/SponsorPage"));

function ScrollReset() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    // Deep link from another page (e.g. /#register): wait for the section to mount, then go there.
    const id = decodeURIComponent(hash.slice(1));
    let tries = 0;
    const timer = window.setInterval(() => {
      const found = !!document.getElementById(id);
      if (found || ++tries > 50) {
        window.clearInterval(timer);
        // Lazy: the pages that have sections already load the scroll module, so the entry chunk stays small.
        if (found) import("./shared/scroll").then((m) => m.goTo(id));
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [pathname, hash]);
  return null;
}

/** ?ref= in the address of any page: remember which community partner sent this visitor. */
function PartnerMemory() {
  const { search } = useLocation();
  useEffect(() => rememberPartner(search), [search]);
  return null;
}

function RouteFallback() {
  return (
    <div className="route-fallback" role="status" aria-live="polite">
      <span className="route-fallback__ring" aria-hidden />
      <span className="sr-only">Loading experience</span>
    </div>
  );
}

/**
 * The home page's loader, a different spiral each time. It sits above the Suspense boundary so it is on screen
 * from the first frame, before the city's code has arrived; CityPage reveals through it.
 */
function HomeLoader() {
  const { pathname } = useLocation();
  const home = pathname === "/";
  const phase = useLoaderPhase();
  useLayoutEffect(() => {
    if (!home) return;
    beginLoader();
    // Leaving the home page (even mid-fade or mid-viewing) always ends the loader cleanly.
    return () => endLoader();
  }, [home]);
  const run = useLoaderRun();
  return home && phase !== "done" ? <SpiralLoader key={run} spiral={spiralFor(run)} phase={phase} onFaded={endLoader} /> : null;
}

/** The city, unless an old link points at a section that now has its own page. */
function Home() {
  const moved = MOVED_SECTIONS[useLocation().hash];
  return moved ? <Navigate to={moved} replace /> : <CityPage />;
}

function NotFound() {
  // Unknown paths still return the app with status 200, so tell search engines not to index them.
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!meta) return;
    const was = meta.content;
    meta.content = "noindex";
    return () => void (meta.content = was);
  }, []);
  return (
    <main className="not-found">
      <p>That page doesn't exist.</p>
      <Link to="/design-preview">Go to the design preview</Link>
    </main>
  );
}

/** /pydata-indore and the other community partners' short links; any other unknown name is the normal 404. */
function PartnerLink() {
  const partner = partnerFor(useParams().slug);
  return partner ? <Navigate to={`/?ref=${partner.slug}#register`} replace /> : <NotFound />;
}

export default function App() {
  return (
    <>
      <ScrollReset />
      <PartnerMemory />
      <HomeLoader />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/meridian" element={<SitePage />} />
          <Route path="/design-preview" element={<DesignPreviewPage />} />
          <Route path="/cyberverse" element={<CyberversePage />} />
          <Route path="/digital-frontier" element={<DigitalFrontierPage />} />
          <Route path="/guidelines" element={<RulesPage />} />
          <Route path="/code-of-conduct" element={<RulesPage />} />
          <Route path="/travel" element={<TravelPage />} />
          <Route path="/join" element={<JoinPage />} />
          <Route path="/criteria" element={<CriteriaPage />} />
          <Route path="/sponsor" element={<SponsorPage />} />
          {/* Policy pages payment gateways check: one page, five documents (src/shared/content/policies.ts). */}
          {["/terms", "/privacy", "/refunds", "/shipping", "/contact"].map((path) => (
            <Route key={path} path={path} element={<PolicyPage />} />
          ))}
          <Route path="/:slug" element={<PartnerLink />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Analytics />
    </>
  );
}

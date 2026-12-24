import skillfulLogo from "../../city/assets/partners/skillful-night.webp";
import osenLogo from "../../city/assets/partners/osen-night.webp";

export function CollaborationBrand({ className = "", targetId = "partners" }: { className?: string; targetId?: string }) {
  return (
    <a className={`collab-brand ${className}`.trim()} href={`#${targetId}`} aria-label="Skillful × OSEN official collaboration partner">
      <span className="collab-brand__label">In collaboration with</span>
      <span className="collab-brand__logos" aria-label="Skillful × OSEN">
        <img src={skillfulLogo} alt="Skillful" width={760} height={230} />
        <span aria-hidden>×</span>
        <img src={osenLogo} alt="OSEN" width={760} height={252} />
      </span>
    </a>
  );
}

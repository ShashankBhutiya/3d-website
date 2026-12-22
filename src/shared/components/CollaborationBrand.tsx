import skillfulLogo from "../../city/assets/partners/skillful.jpg";
import osenLogo from "../../city/assets/partners/osen-name.png";

export function CollaborationBrand({ className = "", targetId = "partners" }: { className?: string; targetId?: string }) {
  return (
    <a className={`collab-brand ${className}`.trim()} href={`#${targetId}`} aria-label="Skillful × OSEN official collaboration partner">
      <span className="collab-brand__label">In collaboration with</span>
      <span className="collab-brand__logos" aria-label="Skillful × OSEN">
        <img src={skillfulLogo} alt="Skillful" />
        <span aria-hidden>×</span>
        <img src={osenLogo} alt="OSEN" />
      </span>
    </a>
  );
}

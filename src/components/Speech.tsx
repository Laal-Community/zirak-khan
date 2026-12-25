import { CAST, type Who } from "../game/cast";

/** A character's face with a speech bubble. */
export function Speech({ who, children, big = false }: { who: Who; children: React.ReactNode; big?: boolean }) {
  const c = CAST[who];
  return (
    <div className={big ? "speech big" : "speech"}>
      <img className="speech-face" src={c.face} alt={c.name} width={big ? 96 : 56} height={big ? 96 : 56} />
      <div className="speech-bubble">
        <strong>{c.name}</strong>
        <div>{children}</div>
      </div>
    </div>
  );
}

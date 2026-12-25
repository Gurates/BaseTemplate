import { conference } from '../../site/conference';

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <span className="logo">
      <img src={conference.logo} alt="" width={size} height={size} />
    </span>
  );
}

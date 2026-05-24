export const Logo = ({ size = 26 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
    <rect width="28" height="28" rx="7" fill="var(--amber)" fillOpacity=".12"/>
    <rect width="28" height="28" rx="7" stroke="var(--amber)" strokeOpacity=".22" strokeWidth=".75"/>
    <circle cx="8" cy="14" r="2.5" fill="var(--amber)" fillOpacity=".9"/>
    <circle cx="20" cy="14" r="2.5" fill="var(--amber)" fillOpacity=".9"/>
    <path d="M10.5 14C12 14 12 9.5 14 9.5C16 9.5 16 18.5 18 18.5" stroke="var(--amber)" strokeWidth="1.75" strokeLinecap="round" fill="none"/>
  </svg>
)

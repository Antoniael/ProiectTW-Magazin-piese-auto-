// Monograma VYC PROD: litera V desenată ca două margini de șosea, cu linia întreruptă la mijloc
export default function LogoMark({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 4.5 12 20.5l8.5-16" strokeWidth="2.6" />
      <path d="M12 6v8.6" strokeWidth="1.9" strokeDasharray="2.1 2.3" />
    </svg>
  );
}

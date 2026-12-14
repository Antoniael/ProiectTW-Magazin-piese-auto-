// Logoul VYC PROD: o roată cu jantă cu zece spițe fine
const SPITE = "M12.00 9.60L12.00 5.20M13.41 10.06L16.00 6.50M14.28 11.26L18.47 9.90M14.28 12.74L18.47 14.10M13.41 13.94L16.00 17.50M12.00 14.40L12.00 18.80M10.59 13.94L8.00 17.50M9.72 12.74L5.53 14.10M9.72 11.26L5.53 9.90M10.59 10.06L8.00 6.50";

export default function LogoMark({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9.6" strokeWidth="2.4" />
      <circle cx="12" cy="12" r="6.8" strokeWidth="1.1" />
      <path d={SPITE} strokeWidth="1.15" />
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
    </svg>
  );
}

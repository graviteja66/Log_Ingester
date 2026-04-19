const paths = {
  search:
    "M21 21l-4.35-4.35m1.35-5.65a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z",
  refresh:
    "M20 11a8.1 8.1 0 0 0-15.5-2M4 5v4h4m-4 4a8.1 8.1 0 0 0 15.5 2m.5 3v-4h-4",
  clear:
    "M18 6 6 18M6 6l12 12",
  database:
    "M4 7c0 2 3.58 3.5 8 3.5S20 9 20 7s-3.58-3.5-8-3.5S4 5 4 7Zm0 0v10c0 2 3.58 3.5 8 3.5S20 19 20 17V7m0 5c0 2-3.58 3.5-8 3.5S4 14 4 12",
  activity:
    "M3 12h4l3-8 4 16 3-8h4",
  send:
    "M22 2 11 13m11-11-7 20-4-9-9-4 20-7Z",
  clock:
    "M12 6v6l4 2m6-2a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z"
};

export default function Icon({ name, size = 18 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
    >
      <path d={paths[name]} />
    </svg>
  );
}

const PATHS = {
  scissors: (
    <>
      <circle cx="6.75" cy="17.5" r="2.75" />
      <circle cx="17.25" cy="17.5" r="2.75" />
      <path d="M8.5 15.4 15.2 3.2M15.5 15.4 8.8 3.2" />
    </>
  ),
  beard: (
    <>
      <path d="M4.5 3.5V9c0 6.8 3.4 11.5 7.5 11.5S19.5 15.8 19.5 9V3.5" />
      <path d="M7.8 3.5v4.6c0 1.4.4 2.6 1.3 3.4M16.2 3.5v4.6c0 1.4-.4 2.6-1.3 3.4" />
      <path d="M8.4 13.6c1.3-1.2 2.4-1.3 3.6-.4 1.2-.9 2.3-.8 3.6.4" />
      <path d="M10.6 16.3c.9.5 1.9.5 2.8 0" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
    </>
  ),
  team: (
    <>
      <circle cx="9" cy="8" r="3.4" />
      <path d="M2.8 20c.3-3.8 2.8-6 6.2-6s5.9 2.2 6.2 6" />
      <path d="M15.6 4.9a3.4 3.4 0 0 1 0 6.2M17.6 14.5c2.1.8 3.4 2.7 3.6 5.5" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.8" />
      <path d="M4.6 20.5c.4-4.2 3.3-6.6 7.4-6.6s7 2.4 7.4 6.6" />
    </>
  ),
  phone: (
    <path d="M5.2 3.8h3.3l1.6 4.4-2.1 1.3a11.5 11.5 0 0 0 6.5 6.5l1.3-2.1 4.4 1.6v3.3a2 2 0 0 1-2.1 2A16.4 16.4 0 0 1 3.2 5.9a2 2 0 0 1 2-2.1z" />
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.3" />
    </>
  ),
  menu: <path d="M4 8.5h16M4 15.5h16" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
};

export function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg className="i" viewBox="0 0 24 24" aria-hidden>
      {PATHS[name]}
    </svg>
  );
}

const paths = {
  offline: "M3 3l18 18M2 8a16 16 0 0 1 4-2m4-1a16 16 0 0 1 12 3M5 12a11 11 0 0 1 5-2m5 0 4 2M8 16a6 6 0 0 1 8 0M12 20h.01",
  print: "M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1",
  copy: "M8 8h12v13H8zM4 16H3V3h12v1",
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  next: "m9 5 7 7-7 7",
  previous: "m15 5-7 7 7 7",
  check: "M5 12.5 9.5 17 19 7",
  checkBox: "M20 11v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h10m-7 7 4 4L22 4",
  close: "m7 7 10 10M17 7 7 17",
  cards: "M3 14 6 3l13 3M7 9h15v12H7zM11 15h7",
  chat: "M20 11.5a7.5 7.5 0 0 1-7.5 7.5H4l1.7-3.4A7.5 7.5 0 1 1 20 11.5ZM8.5 10h7m-7 4H13",
  clock: "M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM12 8v4l3 2",
  level: "M5 19v-4m5 4v-7m5 7V9m5 10V5",
  play: "M9 5.5 19 12 9 18.5Z",
  pause: "M8 6v12M16 6v12",
  mic: "M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 10v1a7 7 0 0 0 14 0v-1M12 18v4m-4 0h8",
  volume: "M11 5 6 9H3v6h3l5 4V5Zm4.5 3.5a5 5 0 0 1 0 7m2.8-9.8a9 9 0 0 1 0 12.6",
  flame: "M12 21c3.9 0 7-3 7-7 0-3.2-2.2-5.6-3.7-7.8-.6 1.7-1.6 2.8-2.8 3.3C12.3 6.8 11.5 4.7 9.6 3 9.7 6.7 7 9.2 5.9 11.6 5.3 12.6 5 13.7 5 14c0 4 3.1 7 7 7Z",
  bolt: "M13 2 4 14h7l-1 8 10-12h-7l0-8Z",
  refresh: "M20 11a8 8 0 1 0 1.4 4.5M20 5v6h-6",
  logout: "M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4",
  down: "M12 4v15m-6-6 6 6 6-6",
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.9"
      strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}

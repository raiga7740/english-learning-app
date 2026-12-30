const paths = {
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  next: "m9 5 7 7-7 7",
  previous: "m15 5-7 7 7 7",
  check: "M20 11v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h10m-7 7 4 4L22 4",
  cards: "M3 14 6 3l13 3M7 9h15v12H7zM11 15h7",
  chat: "M20 11.5a7.5 7.5 0 0 1-7.5 7.5H4l1.7-3.4A7.5 7.5 0 1 1 20 11.5ZM8.5 10h7m-7 4H13",
  clock: "M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM12 8v4l3 2",
  level: "M5 19v-4m5 4v-7m5 7V9m5 10V5",
  play: "M9 5.5 19 12 9 18.5Z",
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

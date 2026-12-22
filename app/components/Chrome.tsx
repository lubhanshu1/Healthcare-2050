import Link from "next/link";

const paths = {
  mail: "M3 5h18v14H3z M3 6l9 7 9-7",
  lock: "M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3",
  eye: "M2 12Q12 -3 22 12Q12 27 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  hidden: "M3 3l18 18 M9 5q7-2 13 7l-3 4 M5 8l-3 4q5 8 14 6",
  play: "M6 3l15 9-15 9z",
  pause: "M8 5v14M16 5v14",
  reset: "M4 5v6h6 M4 10a8 8 0 1 1 2 8",
  orbit: "M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M5 14C-6 25 17 15 22 7Q24 2 16 5",
  finger: "M3 12a9 9 0 0 1 18 0M6 18c1-3 0-5 1-8 2-6 11-4 11 2l-.5 6M12 12q0 6-2 9 M14 21q1-4 1-9a3 3 0 0 0-6 0q0 4-1 7M3 15v-1M21 15v-1",
  heart: "M12 21 3 12C-2 5 7-1 12 6c5-7 14-1 9 6z",
  lungs: "M12 2v9m0-2-4 4m4-4 4 4M9 6Q6 4 3 12T6 20Q10 19 10 16V6zM15 6Q18 4 21 12T18 20Q14 19 14 16V6z",
  temp: "M9 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0 M12 10v8",
  exit: "M10 3H4v18h6m6-14 5 5-5 5M9 12h12",
  audio: "M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6M19 6q6 6 0 12",
  mute: "M3 9h4l5-4v14l-5-4H3zM16 9l6 6m-6 0 6-6",
  book: "M3 5q5-3 9 0 4-3 9 0v15q-5-3-9 0-4-3-9 0zM12 5v15",
  back: "M15 5l-7 7 7 7",
  zoom: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6M10 7v6M7 10h6",
  minus: "M5 12h14",
};
export function Icon({name}:{name:keyof typeof paths}) {
  return <svg aria-hidden="true" className="hc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}
export function Brand() {
  return <span className="brand"><svg aria-hidden="true" viewBox="0 0 48 36" fill="none" stroke="currentColor" strokeWidth="3.1" strokeLinecap="round">
    <path d="M2 32C10 8 19-2 39 13M46 4C38 28 29 38 9 23M10 15C18 7 30 29 38 21" />
  </svg>Healthcare <span>2050</span></span>;
}
export function MatrixLink({onClick}:{onClick?:()=>void}) {
  return <Link className="hc-button outline matrix-link" href="/matrix" onClick={onClick}><Icon name="orbit"/>Access Secure Matrix</Link>;
}

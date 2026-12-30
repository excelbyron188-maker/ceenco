export type Load = { name: string; watts: number; qty: number; hours: number };
// Rough sizing only: 75% system efficiency, 80% usable battery, 90% inverter efficiency, 25% spare inverter capacity.
export function estimate(loads: Load[], backupHours: number, sunHours: number) {
  const running = loads.reduce((n, l) => n + l.watts * l.qty, 0) / 1000;
  const daily = loads.reduce((n, l) => n + l.watts * l.qty * Math.min(l.hours, 24), 0) / 1000;
  const up = (x: number) => Math.ceil(x * 10) / 10;
  return { daily: up(daily), panels: up(daily / (sunHours * 0.75)), inverter: up((running * 1.25) / 0.8), battery: up((running * backupHours) / (0.8 * 0.9)) };
}
export const parseLoads = (text: string): Load[] => text.split("\n").flatMap((line) => {
  const [name, watts, hours] = line.split(",").map((x) => x.trim());
  return name && Number(watts) > 0 ? [{ name, watts: Number(watts), qty: 0, hours: Number(hours) || 1 }] : [];
});

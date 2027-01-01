export type Load = {
  name: string;
  watts: number;
  qty: number;
  hours: number;
  // Actual appliance runtime within the selected backup period. When omitted,
  // use an even-use estimate based on normal daily hours.
  backupRunHours?: number;
};

const BATTERY_USABLE_FRACTION = 0.8;
const INVERTER_EFFICIENCY = 0.9;

export function getBackupRunHours(load: Load, backupWindowHours: number) {
  const defaultHours = Math.max(0, load.hours) * Math.max(0, backupWindowHours) / 24;
  const requestedHours = load.backupRunHours ?? defaultHours;
  return Math.min(Math.max(0, requestedHours), Math.max(0, backupWindowHours));
}

// Battery capacity is based on energy expected during the autonomy window,
// not connected peak load multiplied by every backup hour.
// The 80% usable battery fraction and 90% inverter efficiency are planning assumptions;
// final design must use the selected equipment data sheets.
export function estimate(loads: Load[], backupHours: number, sunHours: number) {
  const running = loads.reduce((n, l) => n + l.watts * l.qty, 0) / 1000;
  const daily = loads.reduce((n, l) => n + l.watts * l.qty * Math.min(Math.max(l.hours, 0), 24), 0) / 1000;
  const backupEnergy = loads.reduce((n, l) => n + l.watts * l.qty * getBackupRunHours(l, backupHours), 0) / 1000;
  const up = (x: number) => Math.ceil(x * 10) / 10;
  return {
    daily: up(daily),
    panels: up(daily / (sunHours * 0.75)),
    inverter: up((running * 1.25) / 0.8),
    battery: up(backupEnergy / (BATTERY_USABLE_FRACTION * INVERTER_EFFICIENCY)),
  };
}

export const parseLoads = (text: string): Load[] => text.split("\n").flatMap((line) => {
  const [name, watts, hours] = line.split(",").map((x) => x.trim());
  return name && Number(watts) > 0 ? [{ name, watts: Number(watts), qty: 0, hours: Number(hours) || 1 }] : [];
});

"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  Fuel,
  Gauge,
  Leaf,
  Power,
  Radio,
  Route,
} from "lucide-react";
import type {
  AnomalyType,
  EcoState,
  TripData,
  TripTelemetryAnomaly,
} from "@/app/types";

type DashboardProps = {
  vin?: string | null;
  onEndTrip?: (tripData: TripData) => void;
  onDisconnect?: () => void;
};

type Sample = {
  speed: number;
  rpm: number;
  maf: number;
};

type Totals = {
  distance_km: number;
  co2_g: number;
  fuel_l: number;
};

type MetricTileProps = {
  icon: ReactNode;
  label: string;
  value: string | number;
  testId: string;
};

const GASOLINE_CO2_G_PER_LITER = 2310;
const AFR = 14.7;
const GASOLINE_DENSITY_G_PER_L = 745;
const TRIP_TICKS = 15;

const ECO = {
  GREEN: "green",
  YELLOW: "yellow",
  RED: "red",
} as const;

const ECO_COLOR: Record<EcoState, string> = {
  green: "#00FF66",
  yellow: "#FFD600",
  red: "#FF3366",
};

const ECO_GLOW_CLASS: Record<EcoState, string> = {
  green: "eco-glow-green",
  yellow: "eco-glow-yellow",
  red: "eco-glow-red",
};

const ECO_LABEL: Record<EcoState, string> = {
  green: "Fluido",
  yellow: "Accelerazione",
  red: "Brusco",
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

function generateNextSample(prev: Sample, tick: number): Sample {
  let targetSpeed: number;

  if (tick < 2) targetSpeed = 0;
  else if (tick < 5) targetSpeed = 30 + Math.random() * 15;
  else if (tick < 8) targetSpeed = 55 + Math.random() * 20;
  else if (tick < 11) targetSpeed = 70 + Math.random() * 18;
  else if (tick < 13) targetSpeed = 25 + Math.random() * 10;
  else targetSpeed = Math.random() * 5;

  const prevSpeed = prev.speed ?? 0;
  const speed = clamp(
    prevSpeed + (targetSpeed - prevSpeed) * 0.55 + (Math.random() - 0.5) * 4,
    0,
    90
  );

  const idleRpm = 850 + Math.random() * 60;
  const rpm = clamp(
    speed < 3 ? idleRpm : 900 + speed * 22 + (Math.random() - 0.5) * 220,
    800,
    3000
  );

  const maf = clamp(
    1.5 + (rpm / 3000) * 12 + (speed / 90) * 4 + (Math.random() - 0.5) * 0.6,
    1.2,
    20
  );

  return { speed, rpm, maf };
}

function getEcoState(
  prevSpeed: number,
  speed: number,
  rpm: number
): EcoState {
  const deltaSpeed = speed - prevSpeed;

  if (speed < 2 && rpm > 1100) return ECO.RED;
  if (Math.abs(deltaSpeed) > 10) return ECO.RED;
  if (Math.abs(deltaSpeed) > 5) return ECO.YELLOW;
  return ECO.GREEN;
}

export default function DriveDashboard({
  vin = "DEMO-VIN",
  onEndTrip = () => {},
  onDisconnect = () => {},
}: DashboardProps) {
  const [tick, setTick] = useState(0);
  const [sample, setSample] = useState<Sample>({ speed: 0, rpm: 0, maf: 0 });
  const [eco, setEco] = useState<EcoState>(ECO.GREEN);
  const [totals, setTotals] = useState<Totals>({
    distance_km: 0,
    co2_g: 0,
    fuel_l: 0,
  });
  const [ecoCounts, setEcoCounts] = useState<Record<EcoState, number>>({
    green: 0,
    yellow: 0,
    red: 0,
  });
  const [anomalies, setAnomalies] = useState<TripTelemetryAnomaly[]>([]);

  const startTimeRef = useRef<string>(new Date().toISOString());
  const prevSampleRef = useRef<Sample>({ speed: 0, rpm: 0, maf: 0 });
  const lastAnomalyRef = useRef<AnomalyType | null>(null);
  const [holdProgress, setHoldProgress] = useState(0);
  const holdRafRef = useRef<number | null>(null);
  const holdStartRef = useRef<number | null>(null);
  const HOLD_MS = 1500;

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setTick((prevTick) => {
        const nextTick = prevTick + 1;
        const next = generateNextSample(prevSampleRef.current, nextTick - 1);
        const prevSpeed = prevSampleRef.current.speed;
        const ecoState = getEcoState(prevSpeed, next.speed, next.rpm);

        const fuelThisSecond = next.maf / AFR / GASOLINE_DENSITY_G_PER_L;
        const co2ThisSecond = fuelThisSecond * GASOLINE_CO2_G_PER_LITER;
        const distanceThisSecond = next.speed / 3.6 / 1000;

        setSample(next);
        setEco(ecoState);
        prevSampleRef.current = next;

        setTotals((current) => ({
          distance_km: current.distance_km + distanceThisSecond,
          co2_g: current.co2_g + co2ThisSecond,
          fuel_l: current.fuel_l + fuelThisSecond,
        }));

        setEcoCounts((current) => ({
          ...current,
          [ecoState]: current[ecoState] + 1,
        }));

        let anomaly: AnomalyType | null = null;
        const deltaSpeed = next.speed - prevSpeed;

        if (next.speed < 2 && next.rpm > 1100) anomaly = "idling";
        else if (deltaSpeed < -10) anomaly = "harsh_braking";
        else if (deltaSpeed > 10) anomaly = "harsh_acceleration";
        else if (next.rpm > 2700) anomaly = "high_rpm";

        if (anomaly && anomaly !== lastAnomalyRef.current) {
          lastAnomalyRef.current = anomaly;
          setAnomalies((current) => [
            ...current,
            { type: anomaly, t: nextTick, speed: Math.round(next.speed) },
          ]);
        } else if (!anomaly) {
          lastAnomalyRef.current = null;
        }

        if (nextTick >= TRIP_TICKS) {
          window.clearInterval(intervalId);
        }

        return nextTick;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, []);

  const endTrip = (auto: boolean) => {
    const totalDistance = totals.distance_km;
    const totalCO2 = totals.co2_g;
    const averageGramsPerKm =
      totalDistance > 0.0001 ? totalCO2 / totalDistance : 0;

    const totalSamples = ecoCounts.green + ecoCounts.yellow + ecoCounts.red || 1;
    const penalty =
      (ecoCounts.red / totalSamples) * 60 + (ecoCounts.yellow / totalSamples) * 25;
    const ecoScore = Math.round(clamp(100 - penalty, 0, 100));

    onEndTrip({
      driver_id: "drv_001",
      vehicle_vin: vin,
      start_time: startTimeRef.current,
      end_time: new Date().toISOString(),
      total_distance_km: Number(totalDistance.toFixed(3)),
      total_co2_g: Number(totalCO2.toFixed(1)),
      total_fuel_l: Number(totals.fuel_l.toFixed(4)),
      avg_g_km: Number(averageGramsPerKm.toFixed(1)),
      eco_score: ecoScore,
      eco_distribution: ecoCounts,
      telemetry_anomalies: anomalies,
      ended_by: auto ? "auto" : "driver",
      ticks: TRIP_TICKS,
    });
  };

  useEffect(() => {
    if (tick >= TRIP_TICKS) {
      const timeoutId = window.setTimeout(() => endTrip(true), 600);
      return () => window.clearTimeout(timeoutId);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  const cancelHold = () => {
    if (holdRafRef.current !== null) {
      window.cancelAnimationFrame(holdRafRef.current);
    }
    holdRafRef.current = null;
    holdStartRef.current = null;
    setHoldProgress(0);
  };

  const tickHold = () => {
    if (holdStartRef.current === null) return;

    const elapsed = performance.now() - holdStartRef.current;
    const progress = clamp((elapsed / HOLD_MS) * 100, 0, 100);
    setHoldProgress(progress);

    if (progress >= 100) {
      cancelHold();
      endTrip(false);
      return;
    }

    holdRafRef.current = window.requestAnimationFrame(tickHold);
  };

  const startHold = () => {
    if (holdStartRef.current !== null) return;
    holdStartRef.current = performance.now();
    holdRafRef.current = window.requestAnimationFrame(tickHold);
  };

  const avgGkmLive = useMemo(() => {
    return totals.distance_km > 0.001 ? totals.co2_g / totals.distance_km : 0;
  }, [totals]);

  const ringSize = 260;
  const stroke = 10;
  const radius = (ringSize - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const speedPct = clamp(sample.speed / 90, 0, 1);
  const dash = circumference * speedPct;
  const ecoColor = ECO_COLOR[eco];
  const remaining = Math.max(0, TRIP_TICKS - tick);

  return (
    <div
      className="flex h-full flex-col px-5 pt-6 pb-5 sm:px-7"
      data-testid="drive-dashboard"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Radio
            className="h-3.5 w-3.5 text-[#CCFF00] ef-live-pulse"
            strokeWidth={2.5}
            data-testid="live-indicator"
          />
          <span className="label-overline">Live - 1 Hz</span>
        </div>
        <div className="flex items-center gap-3">
          <span
            className="font-telemetry text-xs text-[#8A8A8E]"
            data-testid="trip-countdown"
          >
            T-{String(remaining).padStart(2, "0")}s
          </span>
          <button
            type="button"
            onClick={onDisconnect}
            className="rounded-md border border-[#2A2A2A] p-1.5 text-[#8A8A8E] hover:border-[#FF3366] hover:text-[#FF3366]"
            data-testid="disconnect-button"
            aria-label="Disconnetti"
          >
            <Power className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="relative mx-auto mt-6 flex h-65 w-65 items-center justify-center">
        <svg
          width={ringSize}
          height={ringSize}
          className={`absolute inset-0 ${ECO_GLOW_CLASS[eco]}`}
          style={{ transition: "filter 600ms ease" }}
          data-testid="eco-ring"
        >
          <circle
            cx={ringSize / 2}
            cy={ringSize / 2}
            r={radius}
            stroke="#1A1A1A"
            strokeWidth={stroke}
            fill="none"
          />
          <circle
            cx={ringSize / 2}
            cy={ringSize / 2}
            r={radius}
            stroke={ecoColor}
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circumference}`}
            transform={`rotate(-90 ${ringSize / 2} ${ringSize / 2})`}
            style={{
              transition: "stroke 600ms ease, stroke-dasharray 800ms ease",
            }}
          />
        </svg>

        <div className="relative z-10 flex flex-col items-center">
          <div className="label-overline">Velocità</div>
          <div
            className="font-telemetry text-7xl font-bold leading-none tracking-tighter text-white sm:text-8xl"
            data-testid="live-speed-value"
          >
            {Math.round(sample.speed)}
          </div>
          <div className="mt-1 label-overline">km/h</div>
          <div
            className="mt-3 flex items-center gap-1.5 rounded-full border border-[#2A2A2A] bg-[#0a0a0a]/70 px-2.5 py-1"
            data-testid="eco-state-badge"
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: ecoColor }}
            />
            <span
              className="text-[10px] font-bold uppercase tracking-[0.2em]"
              style={{ color: ecoColor }}
            >
              {ECO_LABEL[eco]}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-end justify-between rounded-2xl border border-[#2A2A2A] bg-[#121212] px-5 py-3">
        <div>
          <div className="label-overline flex items-center gap-1.5">
            <Leaf className="h-3 w-3 text-[#CCFF00]" /> CO₂ media
          </div>
          <div className="mt-0.5 flex items-baseline gap-1">
            <span
              className="font-telemetry text-3xl font-bold tracking-tighter text-white"
              data-testid="live-avg-gkm"
            >
              {avgGkmLive.toFixed(1)}
            </span>
            <span className="font-telemetry text-xs text-[#8A8A8E]">g/km</span>
          </div>
        </div>
        <div className="text-right">
          <div className="label-overline">Distance</div>
          <div
            className="font-telemetry text-base font-semibold text-white"
            data-testid="live-distance"
          >
            {totals.distance_km.toFixed(3)} <span className="text-[#8A8A8E] text-xs">km</span>
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-3">
        <MetricTile
          icon={<Gauge className="h-3.5 w-3.5" />}
          label="Giri"
          value={Math.round(sample.rpm)}
          testId="live-rpm"
        />
        <MetricTile
          icon={<Fuel className="h-3.5 w-3.5" />}
          label="MAF g/s"
          value={sample.maf.toFixed(1)}
          testId="live-maf"
        />
        <MetricTile
          icon={<Route className="h-3.5 w-3.5" />}
          label="CO₂ g"
          value={Math.round(totals.co2_g)}
          testId="live-co2"
        />
      </div>

      <div className="mt-auto pt-4">
        <button
          type="button"
          onPointerDown={startHold}
          onPointerUp={cancelHold}
          onPointerLeave={cancelHold}
          onPointerCancel={cancelHold}
          data-testid="hold-end-trip-button"
          className="relative w-full overflow-hidden rounded-xl border border-[#2A2A2A] bg-[#1A1A1A] px-6 py-4 text-left transition-colors"
        >
          <div
            className="absolute inset-y-0 left-0 transition-[width] duration-75 ease-linear"
            style={{
              width: `${holdProgress}%`,
              background:
                "linear-gradient(90deg, rgba(204,255,0,0.55), rgba(204,255,0,0.05))",
            }}
          />
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <div className="label-overline text-white/80">Tieni premuto</div>
              <div className="mt-1 font-display text-sm font-semibold text-white">
                Chiudi e sincronizza
              </div>
            </div>
            <div className="font-telemetry text-sm text-[#CCFF00]">
              {Math.round(holdProgress)}%
            </div>
          </div>
        </button>
      </div>
    </div>
  );
}

function MetricTile({ icon, label, value, testId }: MetricTileProps) {
  return (
    <div className="rounded-xl border border-[#2A2A2A] bg-[#121212] px-4 py-3">
      <div className="label-overline flex items-center gap-1.5">
        {icon} {label}
      </div>
      <div className="mt-1 flex items-baseline gap-1">
        <span
          className="font-telemetry text-2xl font-bold tracking-tight text-white"
          data-testid={testId}
        >
          {value}
        </span>
      </div>
    </div>
  );
}

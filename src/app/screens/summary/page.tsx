"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CloudUpload,
  Fuel,
  Leaf,
  Power,
  RotateCcw,
  Route,
  Trophy,
} from "lucide-react";
import type { TripData, TripTelemetryAnomaly } from "@/app/types";

type TripSummaryProps = {
  tripData?: TripData;
  onNewTrip?: () => void;
  onDisconnect?: () => void;
};

type StatCardProps = {
  icon: ReactNode;
  label: string;
  value: string | number;
  unit: string;
  testId: string;
};

type DistBarProps = {
  label: string;
  color: string;
  count: number;
  total: number;
};

type LeaderboardEntry = {
  name: string;
  points: number;
  coins: number;
  rank: number;
};

const SYNC_DURATION_MS = 2400;

function scoreColor(score: number): string {
  if (score >= 80) return "#00FF66";
  if (score >= 50) return "#FFD600";
  return "#FF3366";
}

function scoreLabel(score: number): string {
  if (score >= 85) return "Eccellente";
  if (score >= 70) return "Buono";
  if (score >= 50) return "Medio";
  return "Aggressivo";
}

const ANOMALY_LABEL: Record<TripTelemetryAnomaly["type"], string> = {
  harsh_braking: "Frenata brusca",
  harsh_acceleration: "Accelerata brusca",
  idling: "Motore acceso",
  high_rpm: "Giri alti",
};

const FAKE_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, name: "Luca", points: 2480, coins: 32 },
  { rank: 2, name: "Marta", points: 2360, coins: 30 },
  { rank: 3, name: "Giulia", points: 2195, coins: 27 },
  { rank: 4, name: "Marco", points: 2065, coins: 24 },
  { rank: 5, name: "Sara", points: 1920, coins: 21 },
];

export default function TripSummary({ tripData, onNewTrip, onDisconnect }: TripSummaryProps) {
  const activeTripData = tripData ?? {
    driver_id: "drv_001",
    vehicle_vin: "DEMO-VIN",
    start_time: new Date().toISOString(),
    end_time: new Date().toISOString(),
    total_distance_km: 12.345,
    total_co2_g: 4567.8,
    total_fuel_l: 1.2345,
    avg_g_km: 370.2,
    eco_score: 86,
    eco_distribution: { green: 10, yellow: 3, red: 2 },
    telemetry_anomalies: [],
    ended_by: "auto",
    ticks: 15,
  };

  const [synced, setSynced] = useState(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setSynced(true), SYNC_DURATION_MS);
    return () => window.clearTimeout(timeoutId);
  }, []);

  const score = activeTripData.eco_score;
  const scoreTone = scoreColor(score);
  const totalCoins = Math.max(0, Math.floor(score / 10) + activeTripData.eco_distribution.green);
  const coinProgress = score % 100;
  const coinsMissing = Math.max(0, 100 - coinProgress);

  return (
    <div
      className="flex h-full flex-col overflow-y-auto ef-scroll px-5 pt-6 pb-6 sm:px-7"
      data-testid="trip-summary"
    >
      <div className="flex items-center justify-between">
        <div className="label-overline">Report viaggio</div>
        <button
          type="button"
          onClick={onDisconnect}
          className="rounded-md border border-[#2A2A2A] p-1.5 text-[#8A8A8E] hover:border-[#FF3366] hover:text-[#FF3366]"
          data-testid="summary-disconnect-button"
          aria-label="Disconnetti"
        >
          <Power className="h-3.5 w-3.5" />
        </button>
      </div>

      <div
        className="ef-fade-up mt-4 rounded-2xl border border-[#2A2A2A] bg-[#121212] p-5"
        data-testid="eco-score-card"
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="label-overline flex items-center gap-1.5">
              <Leaf className="h-3 w-3" style={{ color: scoreTone }} />
              Eco Score
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span
                className="font-telemetry text-6xl font-bold leading-none tracking-tighter"
                style={{ color: scoreTone }}
                data-testid="eco-score-value"
              >
                {score}
              </span>
              <span className="font-telemetry text-sm text-[#8A8A8E]">/ 100</span>
            </div>
            <div
              className="mt-2 inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em]"
              style={{
                borderColor: `${scoreTone}55`,
                color: scoreTone,
                backgroundColor: `${scoreTone}10`,
              }}
            >
              {scoreLabel(score)}
            </div>
          </div>

          <div className="flex flex-col gap-1.5 pt-1">
            <DistBar
              label="Fluido"
              color="#00FF66"
              count={activeTripData.eco_distribution.green}
              total={activeTripData.ticks}
            />
            <DistBar
              label="Accelerazione"
              color="#FFD600"
              count={activeTripData.eco_distribution.yellow}
              total={activeTripData.ticks}
            />
            <DistBar
              label="Brusco"
              color="#FF3366"
              count={activeTripData.eco_distribution.red}
              total={activeTripData.ticks}
            />
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <StatCard
          icon={<Route className="h-3.5 w-3.5 text-[#CCFF00]" />}
          label="Distanza"
          value={activeTripData.total_distance_km.toFixed(3)}
          unit="km"
          testId="stat-distance"
        />
        <StatCard
          icon={<Fuel className="h-3.5 w-3.5 text-[#CCFF00]" />}
          label="CO2 totale"
          value={Math.round(activeTripData.total_co2_g).toLocaleString()}
          unit="g"
          testId="stat-co2"
        />
        <StatCard
          icon={<Leaf className="h-3.5 w-3.5 text-[#CCFF00]" />}
          label="CO2 media"
          value={activeTripData.avg_g_km.toFixed(1)}
          unit="g/km"
          testId="stat-avg-gkm"
        />
        <StatCard
          icon={<Fuel className="h-3.5 w-3.5 text-[#CCFF00]" />}
          label="Carburante"
          value={activeTripData.total_fuel_l.toFixed(3)}
          unit="L"
          testId="stat-fuel"
        />
      </div>

      {activeTripData.telemetry_anomalies.length > 0 && (
        <div
          className="ef-fade-up mt-3 rounded-2xl border border-[#2A2A2A] bg-[#121212] p-4"
          data-testid="anomalies-list"
        >
          <div className="label-overline flex items-center gap-1.5">
            <AlertTriangle className="h-3 w-3 text-[#FFD600]" />
            Anomalie telemetria - {activeTripData.telemetry_anomalies.length}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {activeTripData.telemetry_anomalies.map((anomaly, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 rounded-md border border-[#2A2A2A] bg-[#0a0a0a] px-2 py-1 font-telemetry text-[10px] text-[#FFD600]"
              >
                <span className="text-[#8A8A8E]">t+{anomaly.t}s</span>
                {ANOMALY_LABEL[anomaly.type] || anomaly.type}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-3 rounded-2xl border border-[#2A2A2A] bg-[#121212] p-4" data-testid="coin-block">
        <div className="flex items-center justify-between">
          <div className="label-overline flex items-center gap-1.5">
            <Trophy className="h-3 w-3 text-[#CCFF00]" />
            Coin
          </div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-[#8A8A8E]">
            {totalCoins} totali
          </div>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-[#0a0a0a]">
          <div
            className="h-full rounded-full bg-[linear-gradient(90deg,#CCFF00,#FFD600)]"
            style={{ width: `${coinProgress}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#8A8A8E]">
          <span>Manca al prossimo coin</span>
          <span>{coinsMissing}%</span>
        </div>
      </div>

      <div
        className="mt-3 rounded-2xl border border-[#2A2A2A] bg-[#121212] p-4"
        data-testid="leaderboard-block"
      >
        <div className="flex items-center justify-between">
          <div className="label-overline flex items-center gap-1.5">
            <Trophy className="h-3 w-3 text-[#CCFF00]" />
            Classifica
          </div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-[#8A8A8E]">
            Punti
          </div>
        </div>
        <div className="mt-3 space-y-2">
          {FAKE_LEADERBOARD.map((entry) => (
            <div
              key={entry.rank}
              className="flex items-center justify-between rounded-xl border border-white/8 bg-[#0a0a0a] px-3 py-2"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-xs font-bold text-white">
                  {entry.rank}
                </div>
                <div>
                  <div className="font-display text-sm font-semibold text-white">
                    {entry.name}
                  </div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-[#8A8A8E]">
                    {entry.coins} coin
                  </div>
                </div>
              </div>
              <div className="font-telemetry text-sm font-bold text-[#CCFF00]">
                {entry.points}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        className="mt-3 rounded-2xl border border-[#2A2A2A] bg-[#121212] p-4"
        data-testid="cloud-sync-block"
      >
        <div className="flex items-center justify-between">
          <div className="label-overline flex items-center gap-1.5">
            <CloudUpload className="h-3 w-3" />
            Sincronizzazione cloud
          </div>
          {synced ? (
            <span
              className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#00FF66]"
              data-testid="sync-status-done"
            >
              <CheckCircle2 className="h-3 w-3" /> Sincronizzato
            </span>
          ) : (
            <span
              className="font-telemetry text-[10px] text-[#CCFF00]"
              data-testid="sync-status-loading"
            >
              invio...
            </span>
          )}
        </div>

        {!synced && (
          <div className="my-5 flex flex-col items-center">
            <CloudUpload
              className="h-10 w-10 text-[#CCFF00] ef-bounce"
              strokeWidth={1.75}
            />
            <div className="mt-3 font-display text-sm font-semibold text-white">
              Sincronizzazione...
            </div>
            <div className="mt-1 font-telemetry text-[11px] text-[#8A8A8E]">
              Analisi {activeTripData.telemetry_anomalies.length} anomalie
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onDisconnect}
          className="rounded-xl border border-[#2A2A2A] bg-[#1A1A1A] px-4 py-3 font-display text-xs font-bold uppercase tracking-[0.18em] text-white hover:border-[#FF3366] hover:text-[#FF3366]"
          data-testid="end-session-button"
        >
          Termina sessione
        </button>
        <button
          type="button"
          onClick={onNewTrip}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#CCFF00] px-4 py-3 font-display text-xs font-bold uppercase tracking-[0.18em] text-black hover:bg-white"
          data-testid="new-trip-button"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Nuovo viaggio
        </button>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, unit, testId }: StatCardProps) {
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
        <span className="font-telemetry text-[11px] text-[#8A8A8E]">{unit}</span>
      </div>
    </div>
  );
}

function DistBar({ label, color, count, total }: DistBarProps) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;

  return (
    <div className="flex items-center gap-2">
      <span className="w-23 shrink-0 text-right text-[9px] font-bold uppercase tracking-[0.15em] text-[#8A8A8E]">
        {label}
      </span>
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[#1A1A1A]">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <span className="font-telemetry text-[10px]" style={{ color }}>
        {count}
      </span>
    </div>
  );
}

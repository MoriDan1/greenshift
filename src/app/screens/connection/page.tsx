"use client";

import { useEffect, useRef, useState } from "react";
import { Bluetooth, ChevronRight, Cpu, ShieldCheck } from "lucide-react";

type ConnectionScreenProps = {
  onConnected?: (vin: string) => void;
};

const MOCK_VIN = "ZHW123456789ABCDE";
const DONGLE_IMG =
  "https://static.prod-images.emergentagent.com/jobs/c05b94a1-91e6-4bc9-b774-81501aa759fb/images/5aa832d5bcde6dae4c5d0048de9a141a9a7c2d987cfd0da1fc4f29835d541b05.png";

const STATUS = {
  IDLE: "idle",
  CONNECTING: "connecting",
  CONNECTED: "connected",
} as const;

type ConnectionStatus = (typeof STATUS)[keyof typeof STATUS];

export default function ConnectionScreen({ onConnected = () => {} }: ConnectionScreenProps) {
  const [status, setStatus] = useState<ConnectionStatus>(STATUS.IDLE);
  const connectTimeoutRef = useRef<number | null>(null);
  const vinTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (connectTimeoutRef.current !== null) {
        window.clearTimeout(connectTimeoutRef.current);
      }
      if (vinTimeoutRef.current !== null) {
        window.clearTimeout(vinTimeoutRef.current);
      }
    };
  }, []);

  const handleConnect = () => {
    if (status !== STATUS.IDLE) return;
    setStatus(STATUS.CONNECTING);

    connectTimeoutRef.current = window.setTimeout(() => {
      setStatus(STATUS.CONNECTED);
      vinTimeoutRef.current = window.setTimeout(
        () => onConnected(MOCK_VIN),
        900
      );
    }, 2000);
  };

  const isConnecting = status === STATUS.CONNECTING;
  const isConnected = status === STATUS.CONNECTED;

  return (
    <div
      className="flex h-full flex-col px-6 pt-10 pb-8 sm:px-8"
      data-testid="connection-screen"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#CCFF00]">
            <Cpu className="h-4 w-4 text-black" strokeWidth={2.5} />
          </div>
          <div className="font-display text-base font-bold tracking-wide">
            GreenShift<span className="text-[#CCFF00]">.</span>
          </div>
        </div>
        <div className="label-overline">v1.0 - obd-ii</div>
      </div>

      <div className="mt-10 flex flex-1 flex-col items-center justify-center text-center">
        <div className="relative mb-8">
          <div
            className={`pointer-events-none absolute inset-0 m-auto h-44 w-44 rounded-full ${
              isConnecting ? "ef-bt-pulse" : ""
            }`}
            style={{
              background:
                "radial-gradient(circle, rgba(204,255,0,0.18) 0%, rgba(204,255,0,0) 70%)",
            }}
          />
          <img
            src={DONGLE_IMG}
            alt="OBD-II dongle"
            className="relative h-48 w-48 object-contain drop-shadow-[0_10px_30px_rgba(204,255,0,0.25)]"
            data-testid="dongle-image"
          />
        </div>

        <h1 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
          Collega. <span className="text-[#CCFF00]">Guida meglio.</span>
        </h1>
        <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#8A8A8E]">
          Collega il dongle OBD-II per avviare eco-telemetria live, CO2 e coaching.
        </p>

        <div className="mt-8 min-h-17 w-full max-w-xs" data-testid="connection-status">
          {status === STATUS.IDLE && (
            <div className="label-overline">In attesa</div>
          )}
          {isConnecting && (
            <div className="ef-fade-up rounded-xl border border-[#2A2A2A] bg-[#121212] px-4 py-3">
              <div className="label-overline mb-1.5 flex items-center justify-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#CCFF00] ef-live-pulse" />
                Connessione
              </div>
              <div className="font-telemetry text-xs text-white">
                CAN ISO 15765-4 - 500 kbps...
              </div>
            </div>
          )}
          {isConnected && (
            <div
              className="ef-fade-up rounded-xl border border-[#CCFF00]/30 bg-[#121212] px-4 py-3"
              data-testid="vin-block"
            >
              <div className="label-overline mb-1 flex items-center justify-center gap-2">
                <ShieldCheck className="h-3 w-3 text-[#00FF66]" />
                Vehicle linked
              </div>
              <div
                className="font-telemetry text-sm font-semibold tracking-wider text-white"
                data-testid="vin-value"
              >
                VIN - {MOCK_VIN}
              </div>
            </div>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={handleConnect}
        disabled={status !== STATUS.IDLE}
        data-testid="connect-obd-button"
        className={`relative mt-6 flex w-full items-center justify-center gap-3 rounded-xl px-6 py-4 font-display text-sm font-bold uppercase tracking-[0.18em] transition-colors ${
          status === STATUS.IDLE
            ? "bg-[#CCFF00] text-black hover:bg-white"
            : "bg-[#1A1A1A] text-[#8A8A8E]"
        }`}
      >
        <Bluetooth
          className={`h-5 w-5 ${isConnecting ? "ef-live-pulse" : ""}`}
          strokeWidth={2.5}
        />
        <span>
          {status === STATUS.IDLE && "Collega OBD-II"}
          {isConnecting && "Connessione..."}
          {isConnected && "Collegato"}
        </span>
        {status === STATUS.IDLE && <ChevronRight className="h-4 w-4" />}
      </button>

      <p className="mt-4 text-center text-[10px] uppercase tracking-[0.22em] text-[#555555]">
        Modalità demo - pairing simulato
      </p>
    </div>
  );
}

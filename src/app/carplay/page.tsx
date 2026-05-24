"use client";

import { useEffect, useMemo, useState } from "react";
import {
    AlertTriangle,
    CheckCircle2,
    CloudRain,
    CloudUpload,
    Mountain,
    Route,
    ThermometerSun,
    TrafficCone,
    Wind,
    Zap,
} from "lucide-react";

type Weather = "clear" | "rain" | "fog" | "wind";
type TrafficLevel = "light" | "moderate" | "heavy";

type EnvState = {
    temperature: number;
    altitude: number;
    slope: number;
    weather: Weather;
    traffic: TrafficLevel;
    speed: number;
    deltaSpeed: number;
    windSpeed: number;
};

type CoachingCard = {
    title: string;
    detail: string;
    tone: "good" | "warn" | "alert";
    icon?: React.ReactNode;
};

type SimulationAnomaly = {
    id: string;
    label: string;
};

const weatherIcon: Record<Weather, React.ReactNode> = {
    clear: <Zap className="h-4 w-4" />,
    rain: <CloudRain className="h-4 w-4" />,
    fog: <Wind className="h-4 w-4" />,
    wind: <Wind className="h-4 w-4" />,
};

const weatherLabel: Record<Weather, string> = {
    clear: "Sereno",
    rain: "Pioggia",
    fog: "Nebbia",
    wind: "Vento forte",
};

const trafficLabel: Record<TrafficLevel, string> = {
    light: "Scorrevole",
    moderate: "Moderato",
    heavy: "Intenso",
};

const trafficTone: Record<TrafficLevel, string> = {
    light: "text-[#00FF66]",
    moderate: "text-[#FFD600]",
    heavy: "text-[#FF3366]",
};

const coachingPalette: Record<CoachingCard["tone"], string> = {
    good: "border-[#00FF66]/30 bg-[#07140c] text-[#D9FFE9]",
    warn: "border-[#FFD600]/30 bg-[#181307] text-[#FFF4C2]",
    alert: "border-[#FF3366]/30 bg-[#18070c] text-[#FFD6DE]",
};

function randomEnv(): EnvState {
    const weatherOptions: Weather[] = ["clear", "rain", "fog", "wind"];
    const trafficOptions: TrafficLevel[] = ["light", "moderate", "heavy"];
    const weather = weatherOptions[Math.floor(Math.random() * weatherOptions.length)];
    const traffic = trafficOptions[Math.floor(Math.random() * trafficOptions.length)];

    const baseSpeed = 42 + Math.random() * 48;
    const deltaSpeed = (Math.random() - 0.5) * 18;

    return {
        temperature: Math.round(2 + Math.random() * 32),
        altitude: Math.round(40 + Math.random() * 900),
        slope: Math.round((Math.random() - 0.5) * 10),
        weather,
        traffic,
        speed: Math.round(baseSpeed),
        deltaSpeed: Math.round(deltaSpeed),
        windSpeed: Math.round(Math.random() * 40),
    };
}

function buildSimulationFrame(
    current: EnvState,
    step: number,
): { nextState: EnvState; anomaly: string | null; finished: boolean } {
    const nextWeather = Math.random() > 0.82 ? randomEnv().weather : current.weather;
    const nextTraffic = Math.random() > 0.86 ? randomEnv().traffic : current.traffic;
    const nextWind = Math.max(0, Math.min(40, current.windSpeed + Math.round((Math.random() - 0.5) * 4)));
    const nextAltitude = Math.max(0, current.altitude + Math.round((Math.random() - 0.5) * 10));
    const nextTemperature = Math.max(-5, Math.min(38, current.temperature + Math.round((Math.random() - 0.5) * 2)));
    const nextSlope = Math.max(-9, Math.min(9, current.slope + Math.round((Math.random() - 0.5) * 2)));

    if (step === 0) {
        return {
            nextState: {
                ...current,
                speed: 0,
                deltaSpeed: 0,
                weather: nextWeather,
                traffic: nextTraffic,
                windSpeed: nextWind,
                altitude: nextAltitude,
                slope: nextSlope,
                temperature: nextTemperature,
            },
            anomaly: null,
            finished: false,
        };
    }

    if (step <= 3) {
        const speed = Math.min(26, current.speed + 6 + Math.round(Math.random() * 4));

        return {
            nextState: {
                ...current,
                speed,
                deltaSpeed: Math.round(speed - current.speed),
                weather: nextWeather,
                traffic: nextTraffic,
                windSpeed: nextWind,
                altitude: nextAltitude,
                slope: nextSlope,
                temperature: nextTemperature,
            },
            anomaly: null,
            finished: false,
        };
    }

    if (step === 4) {
        const speed = Math.min(58, current.speed + 18 + Math.round(Math.random() * 8));

        return {
            nextState: {
                ...current,
                speed,
                deltaSpeed: Math.round(speed - current.speed),
                weather: nextWeather,
                traffic: nextTraffic,
                windSpeed: nextWind,
                altitude: nextAltitude,
                slope: nextSlope,
                temperature: nextTemperature,
            },
            anomaly: "Accelerata brusca rilevata",
            finished: false,
        };
    }

    if (step <= 8) {
        const speed = Math.max(44, Math.min(88, current.speed + Math.round((Math.random() - 0.45) * 8)));

        return {
            nextState: {
                ...current,
                speed,
                deltaSpeed: Math.round(speed - current.speed),
                weather: nextWeather,
                traffic: nextTraffic,
                windSpeed: nextWind,
                altitude: nextAltitude,
                slope: nextSlope,
                temperature: nextTemperature,
            },
            anomaly: null,
            finished: false,
        };
    }

    if (step === 9) {
        const speed = Math.max(26, current.speed - (18 + Math.round(Math.random() * 10)));

        return {
            nextState: {
                ...current,
                speed,
                deltaSpeed: Math.round(speed - current.speed),
                weather: nextWeather,
                traffic: nextTraffic,
                windSpeed: nextWind,
                altitude: nextAltitude,
                slope: nextSlope,
                temperature: nextTemperature,
            },
            anomaly: "Frenata brusca rilevata",
            finished: false,
        };
    }

    if (step <= 13) {
        const speed = Math.max(0, current.speed - (6 + Math.round(Math.random() * 6)));

        return {
            nextState: {
                ...current,
                speed,
                deltaSpeed: Math.round(speed - current.speed),
                weather: nextWeather,
                traffic: nextTraffic,
                windSpeed: nextWind,
                altitude: nextAltitude,
                slope: nextSlope,
                temperature: nextTemperature,
            },
            anomaly: null,
            finished: false,
        };
    }

    return {
        nextState: {
            ...current,
            speed: 0,
            deltaSpeed: -current.speed,
            weather: nextWeather,
            traffic: nextTraffic,
            windSpeed: nextWind,
            altitude: nextAltitude,
            slope: nextSlope,
            temperature: nextTemperature,
        },
        anomaly: null,
        finished: true,
    };
}

function buildCoaching(state: EnvState): Array<CoachingCard | null> {
    const actionCard: CoachingCard | null =
        state.speed === 0
            ? null
            : state.deltaSpeed > 6 || (state.slope > 3 && state.speed < 85)
                ? { title: "Accelera", detail: "Ora", tone: "warn", icon: <Zap className="h-6 w-6" /> }
                : state.deltaSpeed < -6 || state.traffic === "heavy"
                    ? { title: "Mantieni la velocità", detail: "Continua così", tone: "alert", icon: <TrafficCone className="h-6 w-6" /> }
                    : { title: "Rallenta", detail: "Piano", tone: "good", icon: <Route className="h-6 w-6" /> };

    const weatherCard: CoachingCard =
        state.weather === "rain"
            ? { title: "Pioggia", detail: "Piano", tone: "alert", icon: <CloudRain className="h-6 w-6" /> }
            : state.weather === "fog"
                ? { title: "Nebbia", detail: "Attento", tone: "warn", icon: <Wind className="h-6 w-6" /> }
                : state.weather === "wind"
                    ? { title: "Vento forte", detail: "Stabile", tone: "warn", icon: <Wind className="h-6 w-6" /> }
                    : state.temperature < 8
                        ? { title: "Freddo", detail: "Piano", tone: "warn", icon: <ThermometerSun className="h-6 w-6" /> }
                        : { title: "Sole", detail: "Libero", tone: "good", icon: <Zap className="h-6 w-6" /> };

    const roadCard: CoachingCard =
        state.traffic === "heavy"
            ? { title: "Traffico", detail: "Scorrevole", tone: "alert", icon: <TrafficCone className="h-6 w-6" /> }
            : state.traffic === "moderate"
                ? { title: "Traffico", detail: "Intenso", tone: "warn", icon: <TrafficCone className="h-6 w-6" /> }
                : state.slope > 3
                    ? { title: "Traffico", detail: "Strada Libera", tone: "warn", icon: <Mountain className="h-6 w-6" /> }
                    : state.slope < -3
                        ? { title: "Traffico", detail: "Moderato", tone: "good", icon: <Route className="h-6 w-6" /> }
                        : { title: "Traffico", detail: "Scorrevole", tone: "good", icon: <Route className="h-6 w-6" /> };

    return [actionCard, roadCard];
}

function metricValue(value: number, unit: string) {
    return `${value} ${unit}`;
}

const INITIAL_ENV: EnvState = {
    temperature: 18,
    altitude: 210,
    slope: 0,
    weather: "clear",
    traffic: "light",
    speed: 0,
    deltaSpeed: 0,
    windSpeed: 6,
};

export default function CarplayPage() {
    const [state, setState] = useState<EnvState>(() => INITIAL_ENV);
    const [synced, setSynced] = useState(false);
    const [scale, setScale] = useState(1);
    const [simulationStep, setSimulationStep] = useState(0);
    const [simulationDone, setSimulationDone] = useState(false);
    const [anomalies, setAnomalies] = useState<SimulationAnomaly[]>([]);
    const isMoving = state.speed > 0;

    useEffect(() => {
        const updateScale = () => {
            const availableWidth = window.innerWidth - 32;
            const availableHeight = window.innerHeight - 32;
            const widthScale = availableWidth / 1024;
            const heightScale = availableHeight / 600;
            setScale(Math.min(1, widthScale, heightScale));
        };

        updateScale();
        window.addEventListener("resize", updateScale);
        return () => window.removeEventListener("resize", updateScale);
    }, []);

    useEffect(() => {
        const intervalId = window.setInterval(() => {
            setSimulationStep((currentStep) => {
                if (currentStep >= 14) {
                    window.clearInterval(intervalId);
                    setSimulationDone(true);
                    return currentStep;
                }

                const nextStep = currentStep + 1;

                setState((current) => {
                    const frame = buildSimulationFrame(current, nextStep);

                    if (frame.anomaly != null) {
                        const anomalyLabel = frame.anomaly;

                        setAnomalies((currentAnomalies) => {
                            if (currentAnomalies.some((entry) => entry.label === anomalyLabel)) {
                                return currentAnomalies;
                            }

                            return [...currentAnomalies, { id: `${nextStep}-${anomalyLabel}`, label: anomalyLabel }];
                        });
                    }

                    if (frame.finished) {
                        window.clearInterval(intervalId);
                        setSimulationDone(true);
                    }

                    return frame.nextState;
                });

                return nextStep;
            });
        }, 1000);

        return () => window.clearInterval(intervalId);
    }, []);

    useEffect(() => {
        if (isMoving) {
            setSynced(false);
        }
    }, [isMoving]);

    const coaching = useMemo(() => buildCoaching(state).filter((card): card is CoachingCard => card !== null), [state]);
    const stopAnomalies: SimulationAnomaly[] =
        anomalies.length > 0 ? anomalies : [{ id: "none", label: "Nessuna anomalia critica" }];
    const co2Estimate = useMemo(() => {
        const base = 118;
        const weatherPenalty = state.weather === "rain" || state.weather === "fog" ? 14 : 0;
        const trafficPenalty = state.traffic === "heavy" ? 26 : state.traffic === "moderate" ? 10 : 0;
        const slopePenalty = Math.max(0, state.slope) * 3;
        const tempPenalty = state.temperature < 8 ? 8 : state.temperature > 30 ? 6 : 0;
        const speedBonus = Math.max(0, state.speed - 70) * 1.1;

        return Math.max(72, Math.round(base + weatherPenalty + trafficPenalty + slopePenalty + tempPenalty + speedBonus));
    }, [state]);

    return (
        <div className="flex min-h-dvh items-center justify-center overflow-hidden bg-[#050505] p-4 text-white">
            <div
                className="relative overflow-hidden"
                style={{
                    width: `${1024 * scale}px`,
                    height: `${600 * scale}px`,
                }}
            >
                <div
                    className="absolute left-0 top-0 flex h-140 w-5xl min-w-5xl origin-top-left flex-col overflow-hidden rounded-[36px] border border-white/10 bg-[#050505] shadow-[0_0_80px_rgba(0,0,0,0.65)] lg:flex-row"
                    style={{ transform: `scale(${scale})` }}
                >
                    <aside className="flex w-full flex-1 flex-col border-b border-white/10 bg-[radial-gradient(circle_at_top_left,rgba(204,255,0,0.12),transparent_40%),linear-gradient(180deg,#0b0b0b_0%,#050505_100%)] p-4 lg:w-[58%] lg:border-b-0 lg:border-r lg:border-white/10 lg:p-5 xl:p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="label-overline">GreenShift</div>
                                <h1 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                                    Eco Coach
                                </h1>
                            </div>
                            <div className="rounded-full border border-[#CCFF00]/25 bg-[#0e1407] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#CCFF00]">
                                Sessione live
                            </div>
                        </div>

                        <div className="mt-4 grid flex-1 gap-3">
                            {coaching.map((item, index) => (
                                <div
                                    key={`${item.title}-${index}`}
                                    className={`ef-fade-up flex min-h-24 items-center rounded-3xl border px-4 py-4 shadow-[0_0_40px_rgba(0,0,0,0.25)] ${coachingPalette[item.tone]}`}
                                >
                                    <div className="shrink-0 flex items-center justify-center w-12 h-12">
                                        <div className="text-white/90">{item.icon}</div>
                                    </div>
                                    <div className="flex-1 flex flex-col items-center">
                                        <div className="font-display text-2xl font-black leading-none tracking-tight sm:text-3xl text-center">
                                            {item.title}
                                        </div>
                                        <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.24em] text-white/85 text-center">
                                            {item.detail}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-3 grid gap-2 sm:grid-cols-3">
                            <InfoPill
                                icon={<ThermometerSun className="h-4 w-4" />}
                                label="Temperatura"
                                value={metricValue(state.temperature, "°C")}
                            />
                            <InfoPill
                                icon={weatherIcon[state.weather]}
                                label="Meteo"
                                value={weatherLabel[state.weather]}
                            />
                            <InfoPill
                                icon={<Wind className="h-4 w-4" />}
                                label="Vento"
                                value={`${state.windSpeed} km/h`}
                            />
                        </div>
                    </aside>

                    <section className="flex w-full flex-1 flex-col bg-[#080808] p-3 lg:w-[42%] lg:p-4 xl:p-5">
                        <div className="flex items-center justify-between">
                            <div className="text-left">
                                <div className="label-overline text-base sm:text-lg">CO2 stimata</div>
                                <div className="mt-1 flex items-baseline gap-2">
                                    <div className="font-telemetry text-6xl font-bold leading-none tracking-tighter text-[#CCFF00] sm:text-7xl xl:text-[5.5rem]">
                                        {co2Estimate}
                                    </div>
                                    <div className="pb-1 font-display text-xs font-semibold uppercase tracking-[0.25em] text-[#8A8A8E] sm:text-sm">
                                        g/km
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-3xl border border-[#2A2A2A] bg-[#121212] px-3 py-2 text-right">
                                <div className="label-overline text-base sm:text-lg">Velocità attuale</div>
                                <div className="mt-1 flex items-end gap-2">
                                    <div className="font-telemetry text-3xl font-bold leading-none tracking-tighter text-white sm:text-4xl xl:text-[3.5rem]">
                                        {state.speed}
                                    </div>
                                    <div className="pb-1 font-display text-xs font-semibold uppercase tracking-[0.25em] text-[#8A8A8E] sm:text-sm">
                                        km/h
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-3 flex flex-1 min-h-0 flex-col rounded-3xl border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.02))] p-3">
                            {isMoving ? (
                                <div className="flex flex-1 items-center justify-center rounded-2xl border border-white/8 bg-black/20 px-6 text-center">
                                    <div>
                                        <div className="font-display text-5xl font-semibold text-white">
                                            Attento alla strada
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex h-full flex-1 flex-col gap-4">
                                    <div className="flex flex-1 flex-col rounded-2xl border border-[#2A2A2A] bg-[#0a0a0a] p-4">
                                        <div className="label-overline flex items-center gap-1.5 text-base sm:text-lg">
                                            <AlertTriangle className="h-3 w-3 text-[#FFD600]" />
                                            Anomalie rilevate
                                        </div>
                                        <div className="mt-3 flex flex-1 flex-wrap content-start gap-2">
                                            {stopAnomalies.map((anomaly) => (
                                                <span
                                                    key={anomaly.id}
                                                    className="inline-flex items-center rounded-md border border-[#2A2A2A] bg-[#111111] px-3 py-1.5 font-telemetry text-sm text-[#FFD600] sm:text-base"
                                                >
                                                    {anomaly.label}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setSynced(true)}
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[#CCFF00]/30 bg-[#CCFF00] px-6 py-4 font-display text-lg font-black uppercase tracking-[0.2em] text-black shadow-[0_0_24px_rgba(204,255,0,0.35)] hover:bg-[#e6ff66] sm:text-xl"
                                    >
                                        <CloudUpload className="h-4 w-4" />
                                        Sincronizza
                                    </button>

                                    {synced ? (
                                        <span className="inline-flex items-center gap-1.5 self-center text-sm font-bold uppercase tracking-[0.2em] text-[#00FF66] sm:text-base">
                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                            Sincronizzato
                                        </span>
                                    ) : (
                                        <span className="self-center text-sm uppercase tracking-[0.2em] text-[#8A8A8E] sm:text-base">
                                            Pronto alla sincronizzazione
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}

function InfoPill({
    icon,
    label,
    value,
    valueClassName,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
    valueClassName?: string;
}) {
    return (
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#8A8A8E]">
                {icon}
                {label}
            </div>
            <div className={`mt-2 font-display text-lg font-semibold ${valueClassName ?? "text-white"}`}>
                {value}
            </div>
        </div>
    );
}

function MetricCard({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-3xl border border-white/10 bg-[#111111] px-3 py-3">
            <div className="label-overline text-base sm:text-lg">{label}</div>
            <div className="mt-1.5 font-telemetry text-2xl font-bold text-white">{value}</div>
        </div>
    );
}

function MeterRing({
    label,
    value,
    suffix,
    accent,
}: {
    label: string;
    value: number;
    suffix: string;
    accent: string;
}) {
    const size = 120;
    const stroke = 8;
    const radius = (size - stroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const pct = Math.min(1, Math.max(0, value / 140));
    const dash = circumference * pct;

    return (
        <div className="rounded-3xl border border-white/10 bg-[#0d0d0d] p-3">
            <div className="label-overline text-base sm:text-lg">{label}</div>
            <div className="relative mx-auto mt-2 flex h-30 w-30 items-center justify-center">
                <svg width={size} height={size} className="absolute inset-0">
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke="#1D1D1D"
                        strokeWidth={stroke}
                        fill="none"
                    />
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke={accent}
                        strokeWidth={stroke}
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={`${dash} ${circumference}`}
                        transform={`rotate(-90 ${size / 2} ${size / 2})`}
                        style={{ transition: "stroke-dasharray 600ms ease" }}
                    />
                </svg>
                <div className="relative text-center">
                    <div className="font-telemetry text-4xl font-bold text-white">{value}</div>
                    <div className="mt-1 text-xs uppercase tracking-[0.2em] text-[#8A8A8E]">{suffix}</div>
                </div>
            </div>
        </div>
    );
}

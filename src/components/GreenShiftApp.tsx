"use client";

import { useCallback, useState } from "react";
import ConnectionScreen from "@/app/screens/connection/page";
import DriveDashboard from "@/app/screens/dashboard/page";
import TripSummary from "../app/screens/summary/page";
import type { TripData } from "@/app/types";

const SCREEN = {
    CONNECTION: "connection",
    DASHBOARD: "dashboard",
    SUMMARY: "summary",
} as const;

type ScreenName = (typeof SCREEN)[keyof typeof SCREEN];

export default function GreenShiftApp() {
    const [screen, setScreen] = useState<ScreenName>(SCREEN.CONNECTION);
    const [vin, setVin] = useState<string | null>(null);
    const [tripData, setTripData] = useState<TripData | null>(null);

    const handleConnected = useCallback((connectedVin: string) => {
        setVin(connectedVin);
        setTripData(null);
        setScreen(SCREEN.DASHBOARD);
    }, []);

    const handleTripEnd = useCallback((data: TripData) => {
        setTripData(data);
        setScreen(SCREEN.SUMMARY);
    }, []);

    const handleNewTrip = useCallback(() => {
        setTripData(null);
        setScreen(SCREEN.DASHBOARD);
    }, []);

    const handleDisconnect = useCallback(() => {
        setVin(null);
        setTripData(null);
        setScreen(SCREEN.CONNECTION);
    }, []);

    return (
        <div className="App" data-testid="app-root">
            <div
                className="relative mx-auto flex h-dvh w-full max-w-md flex-col overflow-hidden bg-[#050505] text-white shadow-[0_0_60px_rgba(0,0,0,0.6)] md:border-x md:border-[#2A2A2A] ef-carbon"
                data-testid="app-shell"
            >
                {screen === SCREEN.CONNECTION && (
                    <ConnectionScreen onConnected={handleConnected} />
                )}
                {screen === SCREEN.DASHBOARD && (
                    <DriveDashboard
                        vin={vin}
                        onEndTrip={handleTripEnd}
                        onDisconnect={handleDisconnect}
                    />
                )}
                {screen === SCREEN.SUMMARY && tripData && (
                    <TripSummary
                        tripData={tripData}
                        onNewTrip={handleNewTrip}
                        onDisconnect={handleDisconnect}
                    />
                )}
            </div>
        </div>
    );
}
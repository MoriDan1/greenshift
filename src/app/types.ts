export type EcoState = "green" | "yellow" | "red";

export type AnomalyType =
    | "harsh_braking"
    | "harsh_acceleration"
    | "idling"
    | "high_rpm";

export type TripTelemetryAnomaly = {
    type: AnomalyType;
    t: number;
    speed: number;
};

export type TripData = {
    driver_id: string;
    vehicle_vin: string | null;
    start_time: string;
    end_time: string;
    total_distance_km: number;
    total_co2_g: number;
    total_fuel_l: number;
    avg_g_km: number;
    eco_score: number;
    eco_distribution: Record<EcoState, number>;
    telemetry_anomalies: TripTelemetryAnomaly[];
    ended_by: "auto" | "driver";
    ticks: number;
};
"use client";
import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";

export interface HealthSessionData {
    sex?: "male" | "female";
    heightCm?: number;
    weightKg?: number;
    sleepHours?: number;
    weeklyActivityMin?: number;
    systolic?: number;
    diastolic?: number;
    restingHR?: number;
    glucoseMgDl?: number;
    a1cPercent?: number;
    totalChol?: number;
    ldl?: number;
    hdl?: number;
    spo2?: number;
    tempC?: number;
    smokingStatus?: "never" | "former" | "current";
}

type Key = keyof HealthSessionData;



const HealthSessionContext = createContext<{
    data: HealthSessionData;
    suffix: string;
    setMetric: <K extends Key>(key: K, value: HealthSessionData[K]) => void;
    hasMetric: (key: Key) => boolean;
    clearSession: () => void;
} | null>(null);

export function HealthSessionProvider({ children, scope }: { children: ReactNode; scope: string }) {
    const suffix = scope === "demo" ? "" : ":" + scope;
    const storageKey = "healthcare_civilization_2050_ledger" + suffix;
    const [data, setData] = useState<HealthSessionData>(() => {
        if (typeof window === "undefined") return {};
        try {
            const saved = localStorage.getItem(storageKey);
            return saved ? JSON.parse(saved) : {};
        } catch {
            return {};
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(storageKey, JSON.stringify(data));
        } catch (e) {
            console.error("Storage error:", e);
        }
    }, [data, storageKey]);

    const setMetric = useCallback(<K extends Key>(key: K, value: HealthSessionData[K]) => {
        setData((prev) => ({ ...prev, [key]: value }));
    }, []);

    const hasMetric = useCallback((key: Key) => data[key] !== undefined, [data]);

    const clearSession = useCallback(() => {
        setData({});
        try {
            localStorage.removeItem(storageKey);
        } catch { }
    }, [storageKey]);

    return (
        <HealthSessionContext.Provider value={{ data, suffix, setMetric, hasMetric, clearSession }}>
            {children}
        </HealthSessionContext.Provider>
    );
}

export function useHealthSession() {
    const ctx = useContext(HealthSessionContext);
    if (!ctx) throw new Error("useHealthSession must be used within HealthSessionProvider");
    return ctx;
}

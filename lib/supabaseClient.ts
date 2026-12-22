"use client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function configuredClient(): SupabaseClient | null {
    if (!url || !anonKey) return null;
    try {
        return createClient(url, anonKey, { auth: { experimental: { passkey: true } } });
    } catch {
        // A missing or malformed deployment setting must not break the public demo.
        return null;
    }
}

export const supabase = configuredClient();

export interface HealthData{height?:number;weight?:number;sleepHours?:number;activityMinutes?:number;smokingStatus?:"never"|"former"|"current";systolic?:number;diastolic?:number;restingHR?:number;totalChol?:number;ldl?:number;hdl?:number;sex?:"male"|"female";}
export async function writeHealthTelemetry(data:HealthData){if(!supabase)return{ok:false,reason:"Supabase is not configured."};const{error}=await supabase.from("diagnostic_ledger").insert([{metric_type:"health_session",metric_values:data,source_reference:"HEALTHCARE-2050-DEMO"}]);if(error)return{ok:false,reason:error.message};return{ok:true};}

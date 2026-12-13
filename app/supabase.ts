import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

export type Report = {
  id: string | number;
  title: string;
  description: string | null;
  latitude: number;
  longitude: number;
  category: string | null;
  status: "pending" | "approved" | "resolved";
  created_at: string;
};

export type NewReport = {
  title: string;
  description: string;
  category: string;
  latitude: number;
  longitude: number;
};

export async function saveReport(report: NewReport): Promise<Report> {
  const { data, error } = await supabase
    .from("reports")
    .insert([{ ...report, status: "pending" }])
    .select()
    .single();

  if (error) throw error;
  return data as Report;
}

export async function getReports(): Promise<Report[]> {
  const { data, error } = await supabase
    .from("reports")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    return [];
  }
  return data as Report[];
}

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface LeadData {
  full_name: string;
  phone: string;
  email?: string | null;
  message?: string | null;
  property_type?: string | null;
  preferred_location?: string | null;
  interested_in?: string;
  budget_min?: number | null;
  budget_max?: number | null;
  bedrooms?: number | null;
  source?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const leadData: LeadData = await req.json();

    if (!leadData.full_name || !leadData.phone) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Name and phone are required fields",
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const { data, error } = await supabase.from("crm_leads").insert([
      {
        full_name: leadData.full_name,
        phone: leadData.phone,
        email: leadData.email || null,
        message: leadData.message || null,
        property_type: leadData.property_type || null,
        preferred_location: leadData.preferred_location || null,
        interested_in: leadData.interested_in || "primary",
        budget_min: leadData.budget_min || null,
        budget_max: leadData.budget_max || null,
        bedrooms: leadData.bedrooms || null,
        source: leadData.source || "website",
        status: "new",
        priority: "medium",
      },
    ]).select();

    if (error) {
      console.error("Database error:", error);
      return new Response(
        JSON.stringify({
          success: false,
          error: "Failed to save lead data",
        }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Lead submitted successfully",
        lead_id: data[0]?.id,
        data: data,
      }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Webhook error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
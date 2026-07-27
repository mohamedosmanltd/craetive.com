import { createHash } from "node:crypto";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface RequestBody {
  password: string;
}

interface HibpResponse {
  isLeaked: boolean;
  occurrences?: number;
}

Deno.serve(async (req: Request) => {
  try {
    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 200,
        headers: corsHeaders,
      });
    }

    if (req.method !== "POST") {
      return new Response(
        JSON.stringify({ error: "Method not allowed" }),
        {
          status: 405,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const { password }: RequestBody = await req.json();

    if (!password || typeof password !== "string") {
      return new Response(
        JSON.stringify({ error: "Password is required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const sha1Hash = createHash("sha1").update(password).digest("hex").toUpperCase();
    const hashPrefix = sha1Hash.substring(0, 5);
    const hashSuffix = sha1Hash.substring(5);

    const hibpResponse = await fetch(
      `https://api.pwnedpasswords.com/range/${hashPrefix}`,
      {
        headers: {
          "Add-Padding": "true",
          "User-Agent": "Supabase-Edge-Function",
        },
      }
    );

    if (!hibpResponse.ok) {
      return new Response(
        JSON.stringify({ error: "Failed to check password" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const data = await hibpResponse.text();
    const hashes = data.split("\n");
    
    let isLeaked = false;
    let occurrences = 0;

    for (const line of hashes) {
      const [suffix, count] = line.split(":");
      if (suffix === hashSuffix) {
        isLeaked = true;
        occurrences = parseInt(count.trim(), 10);
        break;
      }
    }

    const response: HibpResponse = {
      isLeaked,
      ...(isLeaked && { occurrences }),
    };

    return new Response(
      JSON.stringify(response),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
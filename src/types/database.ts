export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

/** Hand-maintained until `supabase gen types` is wired to a live project. */
export type Database = {
  public: {
    Tables: {
      companies: {
        Row: {
          id: string;
          legal_name: string;
          display_name: string | null;
          currency_code: string;
          timezone: string;
          fiscal_year_start_month: number;
          allow_negative_stock: boolean;
          enabled_modules: Json;
          costing_method: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["companies"]["Row"]> & {
          legal_name: string;
        };
        Update: Partial<Database["public"]["Tables"]["companies"]["Row"]>;
      };
      company_members: {
        Row: {
          id: string;
          company_id: string;
          user_id: string;
          role_id: string;
          is_active: boolean;
        };
      };
      roles: {
        Row: {
          id: string;
          company_id: string;
          code: string;
          name: string;
          is_system: boolean;
        };
      };
    };
  };
};

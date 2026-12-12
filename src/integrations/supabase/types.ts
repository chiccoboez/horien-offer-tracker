export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      annual_targets: {
        Row: {
          budget: number
          created_at: string
          manual_forecast: number | null
          manual_ordered: number | null
          year: number
        }
        ComputedFields: never
        Insert: {
          budget?: number
          created_at?: string
          manual_forecast?: number | null
          manual_ordered?: number | null
          year: number
        }
        Update: {
          budget?: number
          created_at?: string
          manual_forecast?: number | null
          manual_ordered?: number | null
          year?: number
        }
        Relationships: []
      }
      component_codes: {
        Row: {
          code: string
          created_at: string
          family: string
          id: string
          product_name: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          family: string
          id?: string
          product_name: string
        }
        Update: {
          code?: string
          created_at?: string
          family?: string
          id?: string
          product_name?: string
        }
        Relationships: []
      }
      customers: {
        Row: {
          address: string
          company_name: string
          contacts: NonNullable<Json>
          created_at: string
          customer_conditions: NonNullable<Json>
          customer_type: string | null
          id: string
          notes_history: NonNullable<Json>
          pricelist_data: NonNullable<Json>
          pricelist_notes: string | null
          pricelist_validity: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string
          company_name: string
          contacts?: NonNullable<Json>
          created_at?: string
          customer_conditions?: NonNullable<Json>
          customer_type?: string | null
          id?: string
          notes_history?: NonNullable<Json>
          pricelist_data?: NonNullable<Json>
          pricelist_notes?: string | null
          pricelist_validity?: string | null
        }
        Update: {
          address?: string
          company_name?: string
          contacts?: NonNullable<Json>
          created_at?: string
          customer_conditions?: NonNullable<Json>
          customer_type?: string | null
          id?: string
          notes_history?: NonNullable<Json>
          pricelist_data?: NonNullable<Json>
          pricelist_notes?: string | null
          pricelist_validity?: string | null
        }
        Relationships: []
      }
      offers: {
        Row: {
          battery_models: NonNullable<Json>
          country: string
          created_at: string
          customer_name: string
          end_customer_name: string
          exclude_from_metrics: boolean
          forecast_year: number | null
          id: string
          include_in_forecast: boolean
          is_alert_dismissed: boolean
          notes: string
          offer_date: string
          offer_name: string
          offer_type: string
          pdf_url: string | null
          po_date: string | null
          po_number: string | null
          project_files: NonNullable<Json>
          project_name: string
          region: string
          status: string
          total_amount: number
          validity_date: string | null
        }
        ComputedFields: never
        Insert: {
          battery_models?: NonNullable<Json>
          country?: string
          created_at?: string
          customer_name?: string
          end_customer_name?: string
          exclude_from_metrics?: boolean
          forecast_year?: number | null
          id?: string
          include_in_forecast?: boolean
          is_alert_dismissed?: boolean
          notes?: string
          offer_date?: string
          offer_name: string
          offer_type?: string
          pdf_url?: string | null
          po_date?: string | null
          po_number?: string | null
          project_files?: NonNullable<Json>
          project_name?: string
          region?: string
          status?: string
          total_amount?: number
          validity_date?: string | null
        }
        Update: {
          battery_models?: NonNullable<Json>
          country?: string
          created_at?: string
          customer_name?: string
          end_customer_name?: string
          exclude_from_metrics?: boolean
          forecast_year?: number | null
          id?: string
          include_in_forecast?: boolean
          is_alert_dismissed?: boolean
          notes?: string
          offer_date?: string
          offer_name?: string
          offer_type?: string
          pdf_url?: string | null
          po_date?: string | null
          po_number?: string | null
          project_files?: NonNullable<Json>
          project_name?: string
          region?: string
          status?: string
          total_amount?: number
          validity_date?: string | null
        }
        Relationships: []
      }
      projects: {
        Row: {
          country: string
          created_at: string
          end_customer_name: string
          id: string
          involved_companies: NonNullable<Json>
          notes: string
          project_name: string
          specifications_file_name: string | null
          specifications_file_url: string | null
          specifications_text: string
          start_date: string
          status: string
          submitted_offers: NonNullable<Json>
          winning_company: string | null
        }
        ComputedFields: never
        Insert: {
          country?: string
          created_at?: string
          end_customer_name?: string
          id?: string
          involved_companies?: NonNullable<Json>
          notes?: string
          project_name: string
          specifications_file_name?: string | null
          specifications_file_url?: string | null
          specifications_text?: string
          start_date?: string
          status?: string
          submitted_offers?: NonNullable<Json>
          winning_company?: string | null
        }
        Update: {
          country?: string
          created_at?: string
          end_customer_name?: string
          id?: string
          involved_companies?: NonNullable<Json>
          notes?: string
          project_name?: string
          specifications_file_name?: string | null
          specifications_file_url?: string | null
          specifications_text?: string
          start_date?: string
          status?: string
          submitted_offers?: NonNullable<Json>
          winning_company?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      save_customer_note: {
        Args: { customer_id: string; note: Json; remove_note?: boolean }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

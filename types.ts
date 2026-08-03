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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      plant_scans: {
        Row: {
          care_guide: string | null
          common_name: string | null
          created_at: string
          disease: string | null
          health_score: number | null
          id: string
          image_url: string | null
          raw_result: Json | null
          species: string | null
          treatment: string | null
          user_id: string
        }
        Insert: {
          care_guide?: string | null
          common_name?: string | null
          created_at?: string
          disease?: string | null
          health_score?: number | null
          id?: string
          image_url?: string | null
          raw_result?: Json | null
          species?: string | null
          treatment?: string | null
          user_id: string
        }
        Update: {
          care_guide?: string | null
          common_name?: string | null
          created_at?: string
          disease?: string | null
          health_score?: number | null
          id?: string
          image_url?: string | null
          raw_result?: Json | null
          species?: string | null
          treatment?: string | null
          user_id?: string
        }
        Relationships: []
      }
      plants: {
        Row: {
          ai_tags: string[] | null
          ayurvedic_uses: string[] | null
          bengali_name: string | null
          care: Json | null
          care_instructions: string | null
          category: string | null
          common_names: string[] | null
          conservation_status: string | null
          created_at: string
          culinary_uses: string[] | null
          description: string | null
          economic_uses: string[] | null
          family: string | null
          flower_color: string | null
          flowering_season: string | null
          fruit_type: string | null
          fruiting_season: string | null
          gallery_images: string[] | null
          genus: string | null
          growth_rate: string | null
          gujarati_name: string | null
          habitat: string | null
          height: string | null
          hindi_name: string | null
          humidity_requirement: string | null
          id: string
          image_url: string | null
          kannada_name: string | null
          leaf_color: string | null
          leaf_shape: string | null
          lifespan: string | null
          local_names: string[] | null
          malayalam_name: string | null
          marathi_name: string | null
          medicinal_uses: string[] | null
          native_region: string | null
          regional_names: Json | null
          root_type: string | null
          scientific_name: string
          seed_type: string | null
          slug: string
          soil_type: string | null
          source: string | null
          species: string | null
          states_found: string[] | null
          subcategory: string | null
          sunlight_requirement: string | null
          tamil_name: string | null
          telugu_name: string | null
          temperature_range: string | null
          thumbnail_url: string | null
          toxicity: string | null
          updated_at: string
          water_requirement: string | null
          width: string | null
        }
        Insert: {
          ai_tags?: string[] | null
          ayurvedic_uses?: string[] | null
          bengali_name?: string | null
          care?: Json | null
          care_instructions?: string | null
          category?: string | null
          common_names?: string[] | null
          conservation_status?: string | null
          created_at?: string
          culinary_uses?: string[] | null
          description?: string | null
          economic_uses?: string[] | null
          family?: string | null
          flower_color?: string | null
          flowering_season?: string | null
          fruit_type?: string | null
          fruiting_season?: string | null
          gallery_images?: string[] | null
          genus?: string | null
          growth_rate?: string | null
          gujarati_name?: string | null
          habitat?: string | null
          height?: string | null
          hindi_name?: string | null
          humidity_requirement?: string | null
          id?: string
          image_url?: string | null
          kannada_name?: string | null
          leaf_color?: string | null
          leaf_shape?: string | null
          lifespan?: string | null
          local_names?: string[] | null
          malayalam_name?: string | null
          marathi_name?: string | null
          medicinal_uses?: string[] | null
          native_region?: string | null
          regional_names?: Json | null
          root_type?: string | null
          scientific_name: string
          seed_type?: string | null
          slug: string
          soil_type?: string | null
          source?: string | null
          species?: string | null
          states_found?: string[] | null
          subcategory?: string | null
          sunlight_requirement?: string | null
          tamil_name?: string | null
          telugu_name?: string | null
          temperature_range?: string | null
          thumbnail_url?: string | null
          toxicity?: string | null
          updated_at?: string
          water_requirement?: string | null
          width?: string | null
        }
        Update: {
          ai_tags?: string[] | null
          ayurvedic_uses?: string[] | null
          bengali_name?: string | null
          care?: Json | null
          care_instructions?: string | null
          category?: string | null
          common_names?: string[] | null
          conservation_status?: string | null
          created_at?: string
          culinary_uses?: string[] | null
          description?: string | null
          economic_uses?: string[] | null
          family?: string | null
          flower_color?: string | null
          flowering_season?: string | null
          fruit_type?: string | null
          fruiting_season?: string | null
          gallery_images?: string[] | null
          genus?: string | null
          growth_rate?: string | null
          gujarati_name?: string | null
          habitat?: string | null
          height?: string | null
          hindi_name?: string | null
          humidity_requirement?: string | null
          id?: string
          image_url?: string | null
          kannada_name?: string | null
          leaf_color?: string | null
          leaf_shape?: string | null
          lifespan?: string | null
          local_names?: string[] | null
          malayalam_name?: string | null
          marathi_name?: string | null
          medicinal_uses?: string[] | null
          native_region?: string | null
          regional_names?: Json | null
          root_type?: string | null
          scientific_name?: string
          seed_type?: string | null
          slug?: string
          soil_type?: string | null
          source?: string | null
          species?: string | null
          states_found?: string[] | null
          subcategory?: string | null
          sunlight_requirement?: string | null
          tamil_name?: string | null
          telugu_name?: string | null
          temperature_range?: string | null
          thumbnail_url?: string | null
          toxicity?: string | null
          updated_at?: string
          water_requirement?: string | null
          width?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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

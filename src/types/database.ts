export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          display_name: string | null
          created_at: string
          updated_at: string
          onboarding_completed: boolean
        }
        Insert: {
          id: string
          display_name?: string | null
          created_at?: string
          updated_at?: string
          onboarding_completed?: boolean
        }
        Update: {
          id?: string
          display_name?: string | null
          updated_at?: string
          onboarding_completed?: boolean
        }
      }
      user_dashboard_preferences: {
        Row: {
          user_id: string
          theme: string
          density: string
          layout_json: Record<string, unknown> | null
          visible_widgets: string[]
          default_season: number
          glossary_tooltips_enabled: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          theme?: string
          density?: string
          layout_json?: Record<string, unknown> | null
          visible_widgets?: string[]
          default_season?: number
          glossary_tooltips_enabled?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          theme?: string
          density?: string
          layout_json?: Record<string, unknown> | null
          visible_widgets?: string[]
          default_season?: number
          glossary_tooltips_enabled?: boolean
          updated_at?: string
        }
      }
      seasons: {
        Row: { year: number; is_current: boolean; created_at: string }
        Insert: { year: number; is_current?: boolean; created_at?: string }
        Update: { is_current?: boolean }
      }
      meetings: {
        Row: {
          meeting_key: number
          season_year: number
          grand_prix_name: string
          official_name: string
          country_name: string
          country_code: string
          circuit_name: string
          location: string
          start_date: string
          end_date: string
          round_number: number
          slug: string
          created_at: string
          updated_at: string
        }
        Insert: {
          meeting_key: number
          season_year: number
          grand_prix_name: string
          official_name: string
          country_name: string
          country_code: string
          circuit_name: string
          location: string
          start_date: string
          end_date: string
          round_number: number
          slug: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          grand_prix_name?: string
          official_name?: string
          start_date?: string
          end_date?: string
          round_number?: number
          updated_at?: string
        }
      }
      sessions: {
        Row: {
          session_key: number
          meeting_key: number
          session_name: string
          session_type: string
          date_start: string
          date_end: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          session_key: number
          meeting_key: number
          session_name: string
          session_type: string
          date_start: string
          date_end?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          date_end?: string | null
          updated_at?: string
        }
      }
      drivers: {
        Row: {
          driver_number: number
          full_name: string
          first_name: string
          last_name: string
          broadcast_name: string
          name_acronym: string
          team_name: string
          country_code: string
          headshot_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          driver_number: number
          full_name: string
          first_name: string
          last_name: string
          broadcast_name: string
          name_acronym: string
          team_name: string
          country_code: string
          headshot_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          full_name?: string
          team_name?: string
          headshot_url?: string | null
          updated_at?: string
        }
      }
      teams: {
        Row: {
          team_name: string
          slug: string
          team_colour: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          team_name: string
          slug: string
          team_colour?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          slug?: string
          team_colour?: string | null
          updated_at?: string
        }
      }
      race_reports: {
        Row: {
          id: string
          meeting_key: number
          session_key: number
          season_year: number
          title: string
          status: string
          share_slug: string
          public_share_enabled: boolean
          headline: string | null
          subheadline: string | null
          summary: string | null
          report_json: Record<string, unknown> | null
          source_data_hash: string | null
          ai_provider: string | null
          ai_model: string | null
          report_source: string | null
          generated_at: string | null
          error_message: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          meeting_key: number
          session_key: number
          season_year: number
          title: string
          status?: string
          share_slug: string
          public_share_enabled?: boolean
          headline?: string | null
          subheadline?: string | null
          summary?: string | null
          report_json?: Record<string, unknown> | null
          source_data_hash?: string | null
          ai_provider?: string | null
          ai_model?: string | null
          report_source?: string | null
          generated_at?: string | null
          error_message?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          status?: string
          headline?: string | null
          subheadline?: string | null
          summary?: string | null
          report_json?: Record<string, unknown> | null
          source_data_hash?: string | null
          ai_provider?: string | null
          ai_model?: string | null
          report_source?: string | null
          generated_at?: string | null
          error_message?: string | null
          updated_at?: string
        }
      }
      report_bookmarks: {
        Row: { id: string; user_id: string; report_id: string; created_at: string }
        Insert: { id?: string; user_id: string; report_id: string; created_at?: string }
        Update: never
      }
      user_favorite_drivers: {
        Row: { id: string; user_id: string; driver_number: number; created_at: string }
        Insert: { id?: string; user_id: string; driver_number: number; created_at?: string }
        Update: never
      }
      user_favorite_teams: {
        Row: { id: string; user_id: string; team_name: string; created_at: string }
        Insert: { id?: string; user_id: string; team_name: string; created_at?: string }
        Update: never
      }
      job_runs: {
        Row: {
          id: string
          job_type: string
          meeting_key: number | null
          session_key: number | null
          status: string
          attempt_count: number
          log_json: Record<string, unknown> | null
          error_message: string | null
          started_at: string
          finished_at: string | null
        }
        Insert: {
          id?: string
          job_type: string
          meeting_key?: number | null
          session_key?: number | null
          status?: string
          attempt_count?: number
          log_json?: Record<string, unknown> | null
          error_message?: string | null
          started_at?: string
          finished_at?: string | null
        }
        Update: {
          status?: string
          attempt_count?: number
          log_json?: Record<string, unknown> | null
          error_message?: string | null
          finished_at?: string | null
        }
      }
      glossary_terms: {
        Row: {
          id: string
          slug: string
          term: string
          short_definition: string
          long_definition: string
          aliases: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          term: string
          short_definition: string
          long_definition: string
          aliases?: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          short_definition?: string
          long_definition?: string
          aliases?: string[]
          updated_at?: string
        }
      }
    }
  }
}

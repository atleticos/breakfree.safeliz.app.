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
      account_pins: {
        Row: {
          digest: string
          failures: number
          locked_until: string | null
          salt: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          digest: string
          failures?: number
          locked_until?: string | null
          salt: string
          user_id: string
        }
        Update: {
          digest?: string
          failures?: number
          locked_until?: string | null
          salt?: string
          user_id?: string
        }
        Relationships: []
      }
      body_metric_entries: {
        Row: {
          created_at: string
          id: string
          measured_on: string
          metric: string
          user_id: string
          value: number
          value2: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          measured_on?: string
          metric: string
          user_id?: string
          value: number
          value2?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          measured_on?: string
          metric?: string
          user_id?: string
          value?: number
          value2?: number | null
        }
        Relationships: []
      }
      cardio_sessions: {
        Row: {
          activity: string
          calories: number
          created_at: string
          day_key: string | null
          distance_m: number
          duration_s: number
          elevation_gain_m: number
          id: string
          route: NonNullable<Json>
          started_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity?: string
          calories?: number
          created_at?: string
          day_key?: string | null
          distance_m?: number
          duration_s: number
          elevation_gain_m?: number
          id?: string
          route?: NonNullable<Json>
          started_at: string
          user_id?: string
        }
        Update: {
          activity?: string
          calories?: number
          created_at?: string
          day_key?: string | null
          distance_m?: number
          duration_s?: number
          elevation_gain_m?: number
          id?: string
          route?: NonNullable<Json>
          started_at?: string
          user_id?: string
        }
        Relationships: []
      }
      catalog_products: {
        Row: {
          active: boolean
          commission_rate_bps: number | null
          country: string | null
          created_at: string
          created_by: string
          currency: string | null
          delivery_mode: string
          description: string
          id: string
          image_url: string | null
          kind: string
          price_minor: number | null
          sku: string
          stock: number | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          commission_rate_bps?: number | null
          country?: string | null
          created_at?: string
          created_by?: string
          currency?: string | null
          delivery_mode?: string
          description?: string
          id?: string
          image_url?: string | null
          kind: string
          price_minor?: number | null
          sku: string
          stock?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          commission_rate_bps?: number | null
          country?: string | null
          created_at?: string
          created_by?: string
          currency?: string | null
          delivery_mode?: string
          description?: string
          id?: string
          image_url?: string | null
          kind?: string
          price_minor?: number | null
          sku?: string
          stock?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      catalog_sales: {
        Row: {
          amount_minor: number
          buyer_id: string
          coach_id: string | null
          commission_minor: number | null
          commission_rate_bps: number | null
          completed_at: string | null
          created_at: string
          currency: string
          id: string
          payment_provider: string
          payment_reference: string
          product_id: string
          quantity: number
          status: string
        }
        ComputedFields: never
        Insert: {
          amount_minor: number
          buyer_id: string
          coach_id?: string | null
          commission_minor?: number | null
          commission_rate_bps?: number | null
          completed_at?: string | null
          created_at?: string
          currency: string
          id?: string
          payment_provider: string
          payment_reference: string
          product_id: string
          quantity?: number
          status?: string
        }
        Update: {
          amount_minor?: number
          buyer_id?: string
          coach_id?: string | null
          commission_minor?: number | null
          commission_rate_bps?: number | null
          completed_at?: string | null
          created_at?: string
          currency?: string
          id?: string
          payment_provider?: string
          payment_reference?: string
          product_id?: string
          quantity?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "catalog_sales_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "catalog_sales_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "user_roles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "catalog_sales_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "catalog_products"
            referencedColumns: ["id"]
          },
        ]
      }
      certification_events: {
        Row: {
          created_at: string
          id: string
          notes: string
          step: number
          user_id: string
          verified_by: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes: string
          step: number
          user_id: string
          verified_by: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string
          step?: number
          user_id?: string
          verified_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "certification_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "consultant_certifications"
            referencedColumns: ["user_id"]
          },
        ]
      }
      client_coach_attributions: {
        Row: {
          attributed_at: string
          client_id: string
          coach_id: string
          referral_code: string | null
          source: string
        }
        ComputedFields: never
        Insert: {
          attributed_at?: string
          client_id: string
          coach_id: string
          referral_code?: string | null
          source?: string
        }
        Update: {
          attributed_at?: string
          client_id?: string
          coach_id?: string
          referral_code?: string | null
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_coach_attributions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "client_coach_attributions_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "user_roles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "client_coach_attributions_referral_code_fkey"
            columns: ["referral_code"]
            isOneToOne: false
            referencedRelation: "coach_referral_codes"
            referencedColumns: ["code"]
          },
        ]
      }
      client_evaluations: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          member_id: string
          owner_id: string
          place: string
          revision: number
          starts_at: string | null
          status: string
          step: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          member_id: string
          owner_id: string
          place?: string
          revision?: number
          starts_at?: string | null
          status?: string
          step?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          member_id?: string
          owner_id?: string
          place?: string
          revision?: number
          starts_at?: string | null
          status?: string
          step?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_evaluations_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      coach_exercises: {
        Row: {
          archived: boolean
          created_at: string
          created_by: string
          goal: string
          id: string
          image_path: string | null
          instructions: string
          level: string
          material: string
          muscle_group: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          created_at?: string
          created_by?: string
          goal?: string
          id?: string
          image_path?: string | null
          instructions?: string
          level?: string
          material?: string
          muscle_group?: string
          name: string
          updated_at?: string
        }
        Update: {
          archived?: boolean
          created_at?: string
          created_by?: string
          goal?: string
          id?: string
          image_path?: string | null
          instructions?: string
          level?: string
          material?: string
          muscle_group?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      coach_referral_codes: {
        Row: {
          active: boolean
          coach_id: string
          code: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          coach_id: string
          code: string
          created_at?: string
        }
        Update: {
          active?: boolean
          coach_id?: string
          code?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "coach_referral_codes_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: true
            referencedRelation: "user_roles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      community_comments: {
        Row: {
          author_id: string
          author_name: string
          body: string
          created_at: string
          id: string
          image_path: string | null
          post_id: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string
          author_name: string
          body: string
          created_at?: string
          id?: string
          image_path?: string | null
          post_id: string
        }
        Update: {
          author_id?: string
          author_name?: string
          body?: string
          created_at?: string
          id?: string
          image_path?: string | null
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      community_group_profiles: {
        Row: {
          avatar_path: string | null
          cover_path: string | null
          description: string
          group_key: string
          name: string
          updated_at: string
          updated_by: string
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          cover_path?: string | null
          description?: string
          group_key: string
          name?: string
          updated_at?: string
          updated_by: string
        }
        Update: {
          avatar_path?: string | null
          cover_path?: string | null
          description?: string
          group_key?: string
          name?: string
          updated_at?: string
          updated_by?: string
        }
        Relationships: []
      }
      community_likes: {
        Row: {
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          post_id: string
          user_id?: string
        }
        Update: {
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      community_memberships: {
        Row: {
          assigned_by: string
          country: string
          trainer_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_by: string
          country: string
          trainer_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          assigned_by?: string
          country?: string
          trainer_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      community_posts: {
        Row: {
          author_id: string
          author_name: string
          body: string
          country: string | null
          created_at: string
          id: string
          image_path: string | null
          trainer_id: string | null
        }
        ComputedFields: never
        Insert: {
          author_id?: string
          author_name: string
          body: string
          country?: string | null
          created_at?: string
          id?: string
          image_path?: string | null
          trainer_id?: string | null
        }
        Update: {
          author_id?: string
          author_name?: string
          body?: string
          country?: string | null
          created_at?: string
          id?: string
          image_path?: string | null
          trainer_id?: string | null
        }
        Relationships: []
      }
      community_rewards: {
        Row: {
          action: string
          created_at: string
          id: string
          points: number
          source_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          points: number
          source_id: string
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          points?: number
          source_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_rewards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      consultant_certifications: {
        Row: {
          completed_steps: number
          country: string
          details: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_steps?: number
          country: string
          details?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_steps?: number
          country?: string
          details?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "consultant_certifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      consultant_communication_status: {
        Row: {
          consultant_id: string
          status: string
          updated_at: string
          updated_by: string
          work_status: string
        }
        ComputedFields: never
        Insert: {
          consultant_id: string
          status?: string
          updated_at?: string
          updated_by: string
          work_status?: string
        }
        Update: {
          consultant_id?: string
          status?: string
          updated_at?: string
          updated_by?: string
          work_status?: string
        }
        Relationships: []
      }
      coordination_plans: {
        Row: {
          content: string
          id: boolean
          updated_at: string
          updated_by: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          id?: boolean
          updated_at?: string
          updated_by: string
        }
        Update: {
          content?: string
          id?: boolean
          updated_at?: string
          updated_by?: string
        }
        Relationships: []
      }
      custom_notifications: {
        Row: {
          active: boolean
          audience: string
          body: string
          created_at: string
          created_by: string
          id: string
          send_time: string
          title: string
          weekdays: number[]
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          audience?: string
          body: string
          created_at?: string
          created_by?: string
          id?: string
          send_time?: string
          title: string
          weekdays?: number[]
        }
        Update: {
          active?: boolean
          audience?: string
          body?: string
          created_at?: string
          created_by?: string
          id?: string
          send_time?: string
          title?: string
          weekdays?: number[]
        }
        Relationships: []
      }
      evaluation_consents: {
        Row: {
          client_signature: NonNullable<Json>
          consultant_name: string
          consultant_phone: string
          consultant_signature: NonNullable<Json>
          document_text: string
          evaluation_id: string
          id: string
          identity_number: string
          member_id: string
          signed_at: string
          signed_by: string
          signer_name: string
        }
        ComputedFields: never
        Insert: {
          client_signature: NonNullable<Json>
          consultant_name: string
          consultant_phone: string
          consultant_signature: NonNullable<Json>
          document_text: string
          evaluation_id: string
          id?: string
          identity_number: string
          member_id: string
          signed_at?: string
          signed_by: string
          signer_name: string
        }
        Update: {
          client_signature?: NonNullable<Json>
          consultant_name?: string
          consultant_phone?: string
          consultant_signature?: NonNullable<Json>
          document_text?: string
          evaluation_id?: string
          id?: string
          identity_number?: string
          member_id?: string
          signed_at?: string
          signed_by?: string
          signer_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "evaluation_consents_evaluation_id_fkey"
            columns: ["evaluation_id"]
            isOneToOne: true
            referencedRelation: "client_evaluations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evaluation_consents_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      gestor_control_logs: {
        Row: {
          channels: string[]
          contacts: number
          countries: string[]
          log_date: string
          notes: string
          tasks: NonNullable<Json>
          updated_at: string
          updated_by: string
        }
        ComputedFields: never
        Insert: {
          channels?: string[]
          contacts?: number
          countries?: string[]
          log_date: string
          notes?: string
          tasks?: NonNullable<Json>
          updated_at?: string
          updated_by?: string
        }
        Update: {
          channels?: string[]
          contacts?: number
          countries?: string[]
          log_date?: string
          notes?: string
          tasks?: NonNullable<Json>
          updated_at?: string
          updated_by?: string
        }
        Relationships: []
      }
      league_week_baselines: {
        Row: {
          created_at: string
          user_id: string
          week_start: string
          xp: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
          week_start: string
          xp?: number
        }
        Update: {
          created_at?: string
          user_id?: string
          week_start?: string
          xp?: number
        }
        Relationships: []
      }
      member_consents: {
        Row: {
          client_signature: NonNullable<Json>
          document_text: string
          id: string
          identity_number: string
          member_id: string
          signed_at: string
          signer_name: string
        }
        ComputedFields: never
        Insert: {
          client_signature: NonNullable<Json>
          document_text: string
          id?: string
          identity_number: string
          member_id: string
          signed_at?: string
          signer_name: string
        }
        Update: {
          client_signature?: NonNullable<Json>
          document_text?: string
          id?: string
          identity_number?: string
          member_id?: string
          signed_at?: string
          signer_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_consents_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      profiles: {
        Row: {
          basics: NonNullable<Json>
          country: string | null
          display_name: string
          last_active_at: string
          photo_path: string | null
          preferences: NonNullable<Json>
          progress: NonNullable<Json>
          revision: number
          user_id: string
          wellness_preferences: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          basics?: NonNullable<Json>
          country?: string | null
          display_name?: string
          last_active_at?: string
          photo_path?: string | null
          preferences?: NonNullable<Json>
          progress?: NonNullable<Json>
          revision?: number
          user_id: string
          wellness_preferences?: NonNullable<Json>
        }
        Update: {
          basics?: NonNullable<Json>
          country?: string | null
          display_name?: string
          last_active_at?: string
          photo_path?: string | null
          preferences?: NonNullable<Json>
          progress?: NonNullable<Json>
          revision?: number
          user_id?: string
          wellness_preferences?: NonNullable<Json>
        }
        Relationships: []
      }
      program_assistant_messages: {
        Row: {
          created_at: string
          id: string
          message: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: NonNullable<Json>
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      program_week_access: {
        Row: {
          available_at: string
          completed_at: string | null
          user_id: string
          week: number
        }
        ComputedFields: never
        Insert: {
          available_at?: string
          completed_at?: string | null
          user_id: string
          week: number
        }
        Update: {
          available_at?: string
          completed_at?: string | null
          user_id?: string
          week?: number
        }
        Relationships: []
      }
      program_week_resources: {
        Row: {
          infographic_path: string | null
          magazine_paths: NonNullable<Json>
          medical_notes: string
          medical_video_url: string
          medical_video_urls: NonNullable<Json>
          updated_at: string
          updated_by: string
          week: number
        }
        ComputedFields: never
        Insert: {
          infographic_path?: string | null
          magazine_paths?: NonNullable<Json>
          medical_notes?: string
          medical_video_url?: string
          medical_video_urls?: NonNullable<Json>
          updated_at?: string
          updated_by?: string
          week: number
        }
        Update: {
          infographic_path?: string | null
          magazine_paths?: NonNullable<Json>
          medical_notes?: string
          medical_video_url?: string
          medical_video_urls?: NonNullable<Json>
          updated_at?: string
          updated_by?: string
          week?: number
        }
        Relationships: []
      }
      routine_covers: {
        Row: {
          key: string
          path: string
          updated_at: string
          updated_by: string
        }
        ComputedFields: never
        Insert: {
          key: string
          path: string
          updated_at?: string
          updated_by?: string
        }
        Update: {
          key?: string
          path?: string
          updated_at?: string
          updated_by?: string
        }
        Relationships: []
      }
      staff_consultations: {
        Row: {
          client: string
          consulted_on: string
          created_at: string
          delivery: string
          id: string
          kit: string
          owner_id: string
          place: string
          start_on: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          client: string
          consulted_on?: string
          created_at?: string
          delivery?: string
          id?: string
          kit?: string
          owner_id?: string
          place?: string
          start_on?: string | null
          status?: string
        }
        Update: {
          client?: string
          consulted_on?: string
          created_at?: string
          delivery?: string
          id?: string
          kit?: string
          owner_id?: string
          place?: string
          start_on?: string | null
          status?: string
        }
        Relationships: []
      }
      staff_countries: {
        Row: {
          country: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          country: string
          created_at?: string
          user_id: string
        }
        Update: {
          country?: string
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      staff_event_responses: {
        Row: {
          attending: boolean | null
          done: boolean
          event_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attending?: boolean | null
          done?: boolean
          event_id: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          attending?: boolean | null
          done?: boolean
          event_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_event_responses_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "staff_events"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_events: {
        Row: {
          created_at: string
          created_by: string
          description: string
          id: string
          kind: string
          place: string
          starts_at: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          kind?: string
          place?: string
          starts_at: string
          title: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          kind?: string
          place?: string
          starts_at?: string
          title?: string
        }
        Relationships: []
      }
      staff_leads: {
        Row: {
          contact: string
          contact_method: string
          country: string | null
          created_at: string
          id: string
          last_contact_at: string | null
          meeting_place: string
          name: string
          next_action: string
          next_action_at: string | null
          notes: string
          owner_id: string
          score: number
          source: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contact?: string
          contact_method?: string
          country?: string | null
          created_at?: string
          id?: string
          last_contact_at?: string | null
          meeting_place?: string
          name: string
          next_action?: string
          next_action_at?: string | null
          notes?: string
          owner_id?: string
          score?: number
          source?: string
          status?: string
          updated_at?: string
        }
        Update: {
          contact?: string
          contact_method?: string
          country?: string | null
          created_at?: string
          id?: string
          last_contact_at?: string | null
          meeting_place?: string
          name?: string
          next_action?: string
          next_action_at?: string | null
          notes?: string
          owner_id?: string
          score?: number
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      staff_positions: {
        Row: {
          country: string | null
          extra_positions: string[]
          position: string
          updated_at: string
          user_id: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          extra_positions?: string[]
          position: string
          updated_at?: string
          user_id: string
          whatsapp?: string | null
        }
        Update: {
          country?: string | null
          extra_positions?: string[]
          position?: string
          updated_at?: string
          user_id?: string
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_positions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_roles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      stock_items: {
        Row: {
          country: string
          created_at: string
          created_by: string
          id: string
          location: string
          low_threshold: number
          quantity: number
          sku: string
          title: string
        }
        ComputedFields: never
        Insert: {
          country: string
          created_at?: string
          created_by: string
          id?: string
          location?: string
          low_threshold?: number
          quantity?: number
          sku: string
          title: string
        }
        Update: {
          country?: string
          created_at?: string
          created_by?: string
          id?: string
          location?: string
          low_threshold?: number
          quantity?: number
          sku?: string
          title?: string
        }
        Relationships: []
      }
      stock_movements: {
        Row: {
          created_at: string
          created_by: string
          id: string
          item_id: string
          member_id: string | null
          quantity: number
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          item_id: string
          member_id?: string | null
          quantity: number
          reason: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          item_id?: string
          member_id?: string | null
          quantity?: number
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "stock_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      support_agents: {
        Row: {
          added_by: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_by?: string
          created_at?: string
          user_id: string
        }
        Update: {
          added_by?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_agents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_roles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      support_reports: {
        Row: {
          body: string
          category: string
          created_at: string
          device: string
          id: string
          reporter_email: string
          reporter_name: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          category?: string
          created_at?: string
          device?: string
          id?: string
          reporter_email?: string
          reporter_name?: string
          status?: string
          user_id?: string
        }
        Update: {
          body?: string
          category?: string
          created_at?: string
          device?: string
          id?: string
          reporter_email?: string
          reporter_name?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      technical_support_contact: {
        Row: {
          id: boolean
          updated_at: string
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          updated_at?: string
          whatsapp?: string
        }
        Update: {
          id?: boolean
          updated_at?: string
          whatsapp?: string
        }
        Relationships: []
      }
      trainer_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          member_id: string
          sender_id: string
          trainer_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          member_id: string
          sender_id?: string
          trainer_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          member_id?: string
          sender_id?: string
          trainer_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          role?: string
          user_id: string
        }
        Update: {
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      workout_coach_comments: {
        Row: {
          body: string
          coach_id: string
          created_at: string
          day_key: string
          id: string
          log_id: string
          member_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          coach_id: string
          created_at?: string
          day_key: string
          id?: string
          log_id: string
          member_id: string
        }
        Update: {
          body?: string
          coach_id?: string
          created_at?: string
          day_key?: string
          id?: string
          log_id?: string
          member_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_coach_comments_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      workout_plan_assignments: {
        Row: {
          assigned_at: string
          assigned_by: string
          member_id: string
          plan_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          assigned_by?: string
          member_id: string
          plan_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string
          member_id?: string
          plan_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_plan_assignments_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "workout_plan_assignments_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "workout_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_plans: {
        Row: {
          created_at: string
          created_by: string
          days: number
          description: string
          exercises: NonNullable<Json>
          goal: string
          id: string
          level: string
          program_week: number | null
          replaces: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          days?: number
          description?: string
          exercises?: NonNullable<Json>
          goal?: string
          id?: string
          level?: string
          program_week?: number | null
          replaces?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          days?: number
          description?: string
          exercises?: NonNullable<Json>
          goal?: string
          id?: string
          level?: string
          program_week?: number | null
          replaces?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      ces_assign_community: {
        Args: { p_country: string; p_member: string; p_trainer: string }
        Returns: undefined
      }
      ces_award_community: {
        Args: { p_action: string; p_source: string }
        Returns: Json
      }
      ces_can_edit_client_metrics: {
        Args: { p_member: string }
        Returns: boolean
      }
      ces_can_edit_group: { Args: { p_key: string }; Returns: boolean }
      ces_can_read_country: { Args: { c: string }; Returns: boolean }
      ces_can_read_evaluation: { Args: { p_member: string }; Returns: boolean }
      ces_can_read_group: { Args: { p_key: string }; Returns: boolean }
      ces_certify_step: {
        Args: { p_notes: string; p_step: number; p_user: string }
        Returns: undefined
      }
      ces_claim_referral: { Args: { p_code: string }; Returns: Json }
      ces_comment_workout: {
        Args: { p_body: string; p_day: string; p_log: string; p_member: string }
        Returns: undefined
      }
      ces_community_directory: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      ces_controller_activity: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      ces_controller_activity_period: {
        Args: { p_month?: number; p_year?: number }
        Returns: Json
      }
      ces_controller_consultants: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      ces_delete_my_account: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      ces_evaluation_report: {
        Args: { p_country?: string; p_days?: number }
        Returns: Json
      }
      ces_group_details: { Args: { p_key: string }; Returns: Json }
      ces_has_position: {
        Args: { p_pos: string; p_user: string }
        Returns: boolean
      }
      ces_is_controller: { Args: Record<PropertyKey, never>; Returns: boolean }
      ces_is_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      ces_is_support: { Args: Record<PropertyKey, never>; Returns: boolean }
      ces_is_trainer: { Args: { p_id: string }; Returns: boolean }
      ces_league: { Args: Record<PropertyKey, never>; Returns: Json }
      ces_league_snapshot: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      ces_league_week_start: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      ces_move_stock: {
        Args: {
          p_item: string
          p_member?: string
          p_quantity: number
          p_reason: string
        }
        Returns: undefined
      }
      ces_my_countries: { Args: Record<PropertyKey, never>; Returns: string[] }
      ces_my_country: { Args: Record<PropertyKey, never>; Returns: string }
      ces_my_position: { Args: Record<PropertyKey, never>; Returns: string }
      ces_my_referral: { Args: Record<PropertyKey, never>; Returns: Json }
      ces_program_access: {
        Args: Record<PropertyKey, never>
        Returns: {
          available_at: string
          completed_at: string | null
          user_id: string
          week: number
        }[]
        SetofOptions: {
          from: "*"
          to: "program_week_access"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      ces_public_support_contact: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      ces_referral_dashboard: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      ces_save_client_metrics: {
        Args: { p_date: string; p_entries: Json; p_member: string }
        Returns: undefined
      }
      ces_save_group: {
        Args: {
          p_avatar: string
          p_cover: string
          p_description: string
          p_key: string
          p_name: string
        }
        Returns: undefined
      }
      ces_sees_all: { Args: Record<PropertyKey, never>; Returns: boolean }
      ces_sees_trainer: { Args: { p_trainer: string }; Returns: boolean }
      ces_set_extra_positions: {
        Args: { p_positions: string[]; p_user: string }
        Returns: undefined
      }
      ces_set_position: {
        Args: { p_country: string; p_position: string; p_user: string }
        Returns: undefined
      }
      ces_set_whatsapp: {
        Args: { p_phone: string; p_user: string }
        Returns: undefined
      }
      ces_stock_access: { Args: { p_country: string }; Returns: boolean }
      ces_usage_metrics: { Args: Record<PropertyKey, never>; Returns: Json }
      ces_week_complete: {
        Args: { p_progress: Json; p_week: number }
        Returns: boolean
      }
      ces_workout_history: { Args: { p_member: string }; Returns: Json }
      is_ces_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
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

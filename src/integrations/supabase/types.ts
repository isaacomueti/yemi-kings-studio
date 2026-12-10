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
      app_settings: {
        Row: {
          catwalk_pdf_url: string | null
          contact_email: string | null
          hero_video_url: string | null
          id: number
          notification_emails: string[]
          reply_to: string | null
          site_name: string
          social_links: Json
          updated_at: string
        }
        Insert: {
          catwalk_pdf_url?: string | null
          contact_email?: string | null
          hero_video_url?: string | null
          id?: number
          notification_emails?: string[]
          reply_to?: string | null
          site_name?: string
          social_links?: Json
          updated_at?: string
        }
        Update: {
          catwalk_pdf_url?: string | null
          contact_email?: string | null
          hero_video_url?: string | null
          id?: number
          notification_emails?: string[]
          reply_to?: string | null
          site_name?: string
          social_links?: Json
          updated_at?: string
        }
        Relationships: []
      }
      applications: {
        Row: {
          created_at: string
          email: string
          first_name: string
          id: string
          interest: string
          internal_notes: string | null
          last_name: string
          message: string | null
          phone: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          first_name: string
          id?: string
          interest: string
          internal_notes?: string | null
          last_name: string
          message?: string | null
          phone: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          interest?: string
          internal_notes?: string | null
          last_name?: string
          message?: string | null
          phone?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      articles: {
        Row: {
          author: string | null
          category: string
          content: Json | null
          cover_position: string | null
          cover_url: string | null
          cover_zoom: number
          created_at: string
          discipline_slug: string | null
          display_date: string | null
          display_order: number
          excerpt: string | null
          gallery_urls: string[]
          id: string
          issue_id: string | null
          published_at: string | null
          royalty_id: string | null
          show_published_date: boolean
          slug: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          author?: string | null
          category?: string
          content?: Json | null
          cover_position?: string | null
          cover_url?: string | null
          cover_zoom?: number
          created_at?: string
          discipline_slug?: string | null
          display_date?: string | null
          display_order?: number
          excerpt?: string | null
          gallery_urls?: string[]
          id?: string
          issue_id?: string | null
          published_at?: string | null
          royalty_id?: string | null
          show_published_date?: boolean
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          author?: string | null
          category?: string
          content?: Json | null
          cover_position?: string | null
          cover_url?: string | null
          cover_zoom?: number
          created_at?: string
          discipline_slug?: string | null
          display_date?: string | null
          display_order?: number
          excerpt?: string | null
          gallery_urls?: string[]
          id?: string
          issue_id?: string | null
          published_at?: string | null
          royalty_id?: string | null
          show_published_date?: boolean
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "articles_issue_id_fkey"
            columns: ["issue_id"]
            isOneToOne: false
            referencedRelation: "magazine_issues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "articles_royalty_id_fkey"
            columns: ["royalty_id"]
            isOneToOne: false
            referencedRelation: "hall_of_fame_queens"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_requests: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          location: string | null
          notes: string | null
          phone: string | null
          preferred_date: string | null
          preferred_time: string | null
          pricing_note: string | null
          pricing_preference: string | null
          service: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id?: string
          location?: string | null
          notes?: string | null
          phone?: string | null
          preferred_date?: string | null
          preferred_time?: string | null
          pricing_note?: string | null
          pricing_preference?: string | null
          service: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          location?: string | null
          notes?: string | null
          phone?: string | null
          preferred_date?: string | null
          preferred_time?: string | null
          pricing_note?: string | null
          pricing_preference?: string | null
          service?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      client_sessions: {
        Row: {
          client_email: string
          client_name: string | null
          client_user_id: string | null
          created_at: string
          created_by: string | null
          currency: string
          id: string
          include_logo: boolean | null
          per_photo_price: number | null
          pricing_mode: string
          selected_tier_index: number | null
          status: string
          tiers: Json | null
          title: string
          updated_at: string
        }
        Insert: {
          client_email: string
          client_name?: string | null
          client_user_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          include_logo?: boolean | null
          per_photo_price?: number | null
          pricing_mode?: string
          selected_tier_index?: number | null
          status?: string
          tiers?: Json | null
          title: string
          updated_at?: string
        }
        Update: {
          client_email?: string
          client_name?: string | null
          client_user_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          include_logo?: boolean | null
          per_photo_price?: number | null
          pricing_mode?: string
          selected_tier_index?: number | null
          status?: string
          tiers?: Json | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      discipline_pages: {
        Row: {
          notes: Json | null
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          notes?: Json | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          notes?: Json | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      editorial_posts: {
        Row: {
          body: string | null
          category: string | null
          content: Json | null
          cover_position: string | null
          cover_url: string | null
          cover_zoom: number
          created_at: string
          display_date: string | null
          display_order: number
          excerpt: string | null
          gallery_urls: string[]
          id: string
          published: boolean
          published_at: string | null
          slug: string
          title: string
          updated_at: string
          video_url: string | null
        }
        Insert: {
          body?: string | null
          category?: string | null
          content?: Json | null
          cover_position?: string | null
          cover_url?: string | null
          cover_zoom?: number
          created_at?: string
          display_date?: string | null
          display_order?: number
          excerpt?: string | null
          gallery_urls?: string[]
          id?: string
          published?: boolean
          published_at?: string | null
          slug: string
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          body?: string | null
          category?: string | null
          content?: Json | null
          cover_position?: string | null
          cover_url?: string | null
          cover_zoom?: number
          created_at?: string
          display_date?: string | null
          display_order?: number
          excerpt?: string | null
          gallery_urls?: string[]
          id?: string
          published?: boolean
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      gallery_items: {
        Row: {
          collection: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          display_order: number | null
          id: string
          image_url: string
          is_cover: boolean
          is_featured: boolean
          is_visible: boolean | null
          media_type: string | null
          tags: string[] | null
          thumbnail_url: string | null
          title: string
          updated_at: string | null
          video_url: string | null
        }
        Insert: {
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          image_url: string
          is_cover?: boolean
          is_featured?: boolean
          is_visible?: boolean | null
          media_type?: string | null
          tags?: string[] | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string | null
          video_url?: string | null
        }
        Update: {
          collection?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          image_url?: string
          is_cover?: boolean
          is_featured?: boolean
          is_visible?: boolean | null
          media_type?: string | null
          tags?: string[] | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string | null
          video_url?: string | null
        }
        Relationships: []
      }
      hall_of_fame_queens: {
        Row: {
          achievements: string[] | null
          bio: string | null
          bio_rich: Json | null
          category: string | null
          comment: string | null
          cover_position: string | null
          cover_zoom: number
          created_at: string
          display_date: string | null
          display_order: number
          gallery_urls: string[] | null
          id: string
          name: string
          portrait_url: string | null
          published: boolean
          slug: string
          story: string | null
          title: string | null
          updated_at: string
          year: number | null
        }
        Insert: {
          achievements?: string[] | null
          bio?: string | null
          bio_rich?: Json | null
          category?: string | null
          comment?: string | null
          cover_position?: string | null
          cover_zoom?: number
          created_at?: string
          display_date?: string | null
          display_order?: number
          gallery_urls?: string[] | null
          id?: string
          name: string
          portrait_url?: string | null
          published?: boolean
          slug: string
          story?: string | null
          title?: string | null
          updated_at?: string
          year?: number | null
        }
        Update: {
          achievements?: string[] | null
          bio?: string | null
          bio_rich?: Json | null
          category?: string | null
          comment?: string | null
          cover_position?: string | null
          cover_zoom?: number
          created_at?: string
          display_date?: string | null
          display_order?: number
          gallery_urls?: string[] | null
          id?: string
          name?: string
          portrait_url?: string | null
          published?: boolean
          slug?: string
          story?: string | null
          title?: string | null
          updated_at?: string
          year?: number | null
        }
        Relationships: []
      }
      magazine_issues: {
        Row: {
          content: Json | null
          cover_position: string | null
          cover_url: string | null
          cover_zoom: number
          created_at: string
          date_display_mode: string
          description: string | null
          display_date: string | null
          display_order: number
          gallery_urls: string[]
          id: string
          issue_date: string | null
          published: boolean
          published_at: string | null
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          content?: Json | null
          cover_position?: string | null
          cover_url?: string | null
          cover_zoom?: number
          created_at?: string
          date_display_mode?: string
          description?: string | null
          display_date?: string | null
          display_order?: number
          gallery_urls?: string[]
          id?: string
          issue_date?: string | null
          published?: boolean
          published_at?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: Json | null
          cover_position?: string | null
          cover_url?: string | null
          cover_zoom?: number
          created_at?: string
          date_display_mode?: string
          description?: string | null
          display_date?: string | null
          display_order?: number
          gallery_urls?: string[]
          id?: string
          issue_date?: string | null
          published?: boolean
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      media_assets: {
        Row: {
          alt: string | null
          caption: string | null
          created_at: string
          created_by: string | null
          display_order: number
          folder_id: string | null
          height: number | null
          id: string
          is_hidden: boolean
          kind: string
          mime_type: string | null
          owner_id: string | null
          owner_type: string | null
          size_bytes: number | null
          storage_path: string | null
          tags: string[]
          title: string | null
          updated_at: string
          url: string
          width: number | null
        }
        Insert: {
          alt?: string | null
          caption?: string | null
          created_at?: string
          created_by?: string | null
          display_order?: number
          folder_id?: string | null
          height?: number | null
          id?: string
          is_hidden?: boolean
          kind?: string
          mime_type?: string | null
          owner_id?: string | null
          owner_type?: string | null
          size_bytes?: number | null
          storage_path?: string | null
          tags?: string[]
          title?: string | null
          updated_at?: string
          url: string
          width?: number | null
        }
        Update: {
          alt?: string | null
          caption?: string | null
          created_at?: string
          created_by?: string | null
          display_order?: number
          folder_id?: string | null
          height?: number | null
          id?: string
          is_hidden?: boolean
          kind?: string
          mime_type?: string | null
          owner_id?: string | null
          owner_type?: string | null
          size_bytes?: number | null
          storage_path?: string | null
          tags?: string[]
          title?: string | null
          updated_at?: string
          url?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "media_assets_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "media_folders"
            referencedColumns: ["id"]
          },
        ]
      }
      media_folders: {
        Row: {
          created_at: string
          display_order: number
          id: string
          kind: string
          name: string
          parent_id: string | null
        }
        Insert: {
          created_at?: string
          display_order?: number
          id?: string
          kind?: string
          name: string
          parent_id?: string | null
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: string
          kind?: string
          name?: string
          parent_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "media_folders_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "media_folders"
            referencedColumns: ["id"]
          },
        ]
      }
      page_backgrounds: {
        Row: {
          asset_id: string | null
          created_at: string
          display_order: number
          id: string
          interval_seconds: number
          mode: string
          page_slug: string
          url: string | null
        }
        Insert: {
          asset_id?: string | null
          created_at?: string
          display_order?: number
          id?: string
          interval_seconds?: number
          mode?: string
          page_slug: string
          url?: string | null
        }
        Update: {
          asset_id?: string | null
          created_at?: string
          display_order?: number
          id?: string
          interval_seconds?: number
          mode?: string
          page_slug?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "page_backgrounds_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      page_hero: {
        Row: {
          eyebrow: string | null
          slug: string
          subtitle: string | null
          title: string | null
          updated_at: string
        }
        Insert: {
          eyebrow?: string | null
          slug: string
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          eyebrow?: string | null
          slug?: string
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      popups: {
        Row: {
          active: boolean
          created_at: string
          dismiss_persist: boolean
          display_order: number
          end_at: string | null
          id: string
          image_url: string | null
          link_url: string | null
          placement: string
          start_at: string | null
          title: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          dismiss_persist?: boolean
          display_order?: number
          end_at?: string | null
          id?: string
          image_url?: string | null
          link_url?: string | null
          placement?: string
          start_at?: string | null
          title?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          dismiss_persist?: boolean
          display_order?: number
          end_at?: string | null
          id?: string
          image_url?: string | null
          link_url?: string | null
          placement?: string
          start_at?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      private_galleries: {
        Row: {
          cover_url: string | null
          created_at: string
          created_by: string | null
          expires_at: string | null
          id: string
          owner_email: string | null
          password_hash: string
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          owner_email?: string | null
          password_hash: string
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          owner_email?: string | null
          password_hash?: string
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      private_gallery_items: {
        Row: {
          created_at: string
          display_order: number
          gallery_id: string
          id: string
          image_url: string
          title: string | null
        }
        Insert: {
          created_at?: string
          display_order?: number
          gallery_id: string
          id?: string
          image_url: string
          title?: string | null
        }
        Update: {
          created_at?: string
          display_order?: number
          gallery_id?: string
          id?: string
          image_url?: string
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "private_gallery_items_gallery_id_fkey"
            columns: ["gallery_id"]
            isOneToOne: false
            referencedRelation: "private_galleries"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          updated_at: string | null
          wants_logo: boolean | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string | null
          wants_logo?: boolean | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string | null
          wants_logo?: boolean | null
        }
        Relationships: []
      }
      screenshot_attempts: {
        Row: {
          created_at: string
          id: string
          kind: string | null
          session_id: string | null
          user_agent: string | null
          user_email: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          kind?: string | null
          session_id?: string | null
          user_agent?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string | null
          session_id?: string | null
          user_agent?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "screenshot_attempts_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "client_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      session_finals: {
        Row: {
          created_at: string
          display_order: number
          id: string
          image_url: string
          session_id: string
          storage_path: string | null
        }
        Insert: {
          created_at?: string
          display_order?: number
          id?: string
          image_url: string
          session_id: string
          storage_path?: string | null
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: string
          image_url?: string
          session_id?: string
          storage_path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "session_finals_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "client_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      session_previews: {
        Row: {
          created_at: string
          display_order: number
          id: string
          original_path: string
          preview_url: string
          session_id: string
        }
        Insert: {
          created_at?: string
          display_order?: number
          id?: string
          original_path: string
          preview_url: string
          session_id: string
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: string
          original_path?: string
          preview_url?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_previews_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "client_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      session_selections: {
        Row: {
          created_at: string
          id: string
          preview_id: string
          selected_by: string | null
          session_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          preview_id: string
          selected_by?: string | null
          session_id: string
        }
        Update: {
          created_at?: string
          id?: string
          preview_id?: string
          selected_by?: string | null
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_selections_preview_id_fkey"
            columns: ["preview_id"]
            isOneToOne: false
            referencedRelation: "session_previews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_selections_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "client_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      sub_entries: {
        Row: {
          content: Json | null
          cover_url: string | null
          cover_zoom: number
          created_at: string
          display_date: string | null
          display_order: number
          excerpt: string | null
          gallery_urls: string[]
          id: string
          parent_id: string
          parent_type: string
          published: boolean
          published_at: string | null
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          content?: Json | null
          cover_url?: string | null
          cover_zoom?: number
          created_at?: string
          display_date?: string | null
          display_order?: number
          excerpt?: string | null
          gallery_urls?: string[]
          id?: string
          parent_id: string
          parent_type: string
          published?: boolean
          published_at?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: Json | null
          cover_url?: string | null
          cover_zoom?: number
          created_at?: string
          display_date?: string | null
          display_order?: number
          excerpt?: string | null
          gallery_urls?: string[]
          id?: string
          parent_id?: string
          parent_type?: string
          published?: boolean
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_my_sessions: { Args: never; Returns: number }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user" | "client"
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
    Enums: {
      app_role: ["admin", "moderator", "user", "client"],
    },
  },
} as const

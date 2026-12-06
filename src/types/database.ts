export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '17.1'
  }
  public: {
    Tables: {
      job_applications: {
        Row: {
          cover_note: string
          created_at: string
          customer_note: string
          id: string
          job_id: string
          proposed_rate_inr: number
          status: string
          updated_at: string
          worker_id: string
        }
        Insert: {
          cover_note: string
          created_at?: string
          customer_note?: string
          id?: string
          job_id: string
          proposed_rate_inr: number
          status?: string
          updated_at?: string
          worker_id: string
        }
        Update: {
          cover_note?: string
          created_at?: string
          customer_note?: string
          id?: string
          job_id?: string
          proposed_rate_inr?: number
          status?: string
          updated_at?: string
          worker_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'job_applications_job_id_fkey'
            columns: ['job_id']
            isOneToOne: false
            referencedRelation: 'jobs'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'job_applications_worker_id_fkey'
            columns: ['worker_id']
            isOneToOne: false
            referencedRelation: 'worker_profiles'
            referencedColumns: ['id']
          },
        ]
      }
      jobs: {
        Row: {
          budget_inr: number
          budget_type: string
          category_id: string
          city: string
          created_at: string
          customer_id: string
          description: string
          duration_label: string
          id: string
          locality: string
          preferred_start_date: string | null
          required_skills: string[]
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          budget_inr: number
          budget_type?: string
          category_id: string
          city: string
          created_at?: string
          customer_id: string
          description: string
          duration_label?: string
          id?: string
          locality: string
          preferred_start_date?: string | null
          required_skills?: string[]
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          budget_inr?: number
          budget_type?: string
          category_id?: string
          city?: string
          created_at?: string
          customer_id?: string
          description?: string
          duration_label?: string
          id?: string
          locality?: string
          preferred_start_date?: string | null
          required_skills?: string[]
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'jobs_customer_id_fkey'
            columns: ['customer_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      portfolio_items: {
        Row: {
          created_at: string
          duration: string
          id: string
          location: string
          summary: string
          title: string
          worker_id: string
        }
        Insert: {
          created_at?: string
          duration: string
          id?: string
          location: string
          summary: string
          title: string
          worker_id: string
        }
        Update: {
          created_at?: string
          duration?: string
          id?: string
          location?: string
          summary?: string
          title?: string
          worker_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'portfolio_items_worker_id_fkey'
            columns: ['worker_id']
            isOneToOne: false
            referencedRelation: 'worker_profiles'
            referencedColumns: ['id']
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          city: string
          created_at: string
          full_name: string
          id: string
          locality: string
          role: string
          state: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          city?: string
          created_at?: string
          full_name: string
          id: string
          locality?: string
          role: string
          state?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          city?: string
          created_at?: string
          full_name?: string
          id?: string
          locality?: string
          role?: string
          state?: string
          updated_at?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          comment: string
          created_at: string
          customer_id: string
          id: string
          job_id: string | null
          rating: number
          updated_at: string
          worker_id: string
        }
        Insert: {
          comment: string
          created_at?: string
          customer_id: string
          id?: string
          job_id?: string | null
          rating: number
          updated_at?: string
          worker_id: string
        }
        Update: {
          comment?: string
          created_at?: string
          customer_id?: string
          id?: string
          job_id?: string | null
          rating?: number
          updated_at?: string
          worker_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'reviews_customer_id_fkey'
            columns: ['customer_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'reviews_job_id_fkey'
            columns: ['job_id']
            isOneToOne: false
            referencedRelation: 'jobs'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'reviews_worker_id_fkey'
            columns: ['worker_id']
            isOneToOne: false
            referencedRelation: 'worker_profiles'
            referencedColumns: ['id']
          },
        ]
      }
      saved_workers: {
        Row: {
          created_at: string
          customer_id: string
          id: string
          worker_id: string
        }
        Insert: {
          created_at?: string
          customer_id: string
          id?: string
          worker_id: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          id?: string
          worker_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'saved_workers_customer_id_fkey'
            columns: ['customer_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'saved_workers_worker_id_fkey'
            columns: ['worker_id']
            isOneToOne: false
            referencedRelation: 'worker_profiles'
            referencedColumns: ['id']
          },
        ]
      }
      user_contacts: {
        Row: {
          created_at: string
          email: string
          mobile: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email: string
          mobile: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          mobile?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'user_contacts_user_id_fkey'
            columns: ['user_id']
            isOneToOne: true
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      worker_profiles: {
        Row: {
          availability: string
          bio: string
          category_id: string
          created_at: string
          daily_rate_inr: number
          experience_years: number
          id: string
          kaam_id: string
          languages: string[]
          skills: string[]
          trade_title: string
          updated_at: string
        }
        Insert: {
          availability?: string
          bio?: string
          category_id: string
          created_at?: string
          daily_rate_inr?: number
          experience_years?: number
          id: string
          kaam_id: string
          languages?: string[]
          skills?: string[]
          trade_title: string
          updated_at?: string
        }
        Update: {
          availability?: string
          bio?: string
          category_id?: string
          created_at?: string
          daily_rate_inr?: number
          experience_years?: number
          id?: string
          kaam_id?: string
          languages?: string[]
          skills?: string[]
          trade_title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'worker_profiles_id_fkey'
            columns: ['id']
            isOneToOne: true
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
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

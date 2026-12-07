// Database types for the Fitforge Supabase project, in the `supabase gen types typescript` format.
// Reflects the schema produced by supabase/migrations.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '12';
  };
  public: {
    Tables: {
      cycle_days: {
        Row: {
          user_id: string;
          date: string;
          period: boolean;
          energy: number | null;
          symptoms: string[];
          updated_at: string;
        };
        Insert: {
          user_id?: string;
          date: string;
          period?: boolean;
          energy?: number | null;
          symptoms?: string[];
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          date?: string;
          period?: boolean;
          energy?: number | null;
          symptoms?: string[];
          updated_at?: string;
        };
        Relationships: [];
      };
      exercises: {
        Row: {
          id: string;
          name: string;
          equipment: string | null;
          description: string | null;
          created_at: string | null;
          muscle_group: string | null;
          user_id: string | null;
          variant: string | null;
          load_type: string;
          supports_unilateral: boolean;
        };
        Insert: {
          id?: string;
          name: string;
          equipment?: string | null;
          description?: string | null;
          created_at?: string | null;
          muscle_group?: string | null;
          user_id?: string | null;
          variant?: string | null;
          load_type?: string;
          supports_unilateral?: boolean;
        };
        Update: {
          id?: string;
          name?: string;
          equipment?: string | null;
          description?: string | null;
          created_at?: string | null;
          muscle_group?: string | null;
          user_id?: string | null;
          variant?: string | null;
          load_type?: string;
          supports_unilateral?: boolean;
        };
        Relationships: [];
      };
      exercise_notes: {
        Row: {
          user_id: string;
          exercise_id: string;
          note: string;
          updated_at: string;
        };
        Insert: {
          user_id?: string;
          exercise_id: string;
          note: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          exercise_id?: string;
          note?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'exercise_notes_exercise_id_fkey';
            columns: ['exercise_id'];
            isOneToOne: false;
            referencedRelation: 'exercises';
            referencedColumns: ['id'];
          },
        ];
      };
      plan_workouts: {
        Row: {
          plan_id: string;
          workout_id: string;
          created_at: string;
        };
        Insert: {
          plan_id: string;
          workout_id: string;
          created_at?: string;
        };
        Update: {
          plan_id?: string;
          workout_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'plan_workouts_plan_id_fkey';
            columns: ['plan_id'];
            isOneToOne: false;
            referencedRelation: 'plans';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'plan_workouts_workout_id_fkey';
            columns: ['workout_id'];
            isOneToOne: false;
            referencedRelation: 'workouts';
            referencedColumns: ['id'];
          },
        ];
      };
      plans: {
        Row: {
          id: string;
          user_id: string | null;
          name: string;
          goal: string | null;
          estimated_duration: number | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          name: string;
          goal?: string | null;
          estimated_duration?: number | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          name?: string;
          goal?: string | null;
          estimated_duration?: number | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      sets: {
        Row: {
          id: string;
          workout_exercise_id: string | null;
          workout_log_id: string | null;
          exercise_id: string | null;
          set_number: number | null;
          reps: number | null;
          weight: number | null;
          weight_unit: string;
          unilateral: boolean;
          rir: number | null;
          notes: string | null;
          created_at: string;
          performed_order: number | null;
          planned_position: number | null;
        };
        Insert: {
          id?: string;
          workout_exercise_id?: string | null;
          workout_log_id?: string | null;
          exercise_id?: string | null;
          set_number?: number | null;
          reps?: number | null;
          weight?: number | null;
          weight_unit?: string;
          unilateral?: boolean;
          rir?: number | null;
          notes?: string | null;
          created_at?: string;
          performed_order?: number | null;
          planned_position?: number | null;
        };
        Update: {
          id?: string;
          workout_exercise_id?: string | null;
          workout_log_id?: string | null;
          exercise_id?: string | null;
          set_number?: number | null;
          reps?: number | null;
          weight?: number | null;
          weight_unit?: string;
          unilateral?: boolean;
          rir?: number | null;
          notes?: string | null;
          created_at?: string;
          performed_order?: number | null;
          planned_position?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: 'sets_workout_exercise_id_fkey';
            columns: ['workout_exercise_id'];
            isOneToOne: false;
            referencedRelation: 'workout_exercises';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'sets_workout_log_id_fkey';
            columns: ['workout_log_id'];
            isOneToOne: false;
            referencedRelation: 'workout_logs';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'sets_exercise_id_fkey';
            columns: ['exercise_id'];
            isOneToOne: false;
            referencedRelation: 'exercises';
            referencedColumns: ['id'];
          },
        ];
      };
      users: {
        Row: {
          id: string;
          email: string | null;
          created_at: string | null;
          name: string | null;
          avatar_url: string | null;
        };
        Insert: {
          id: string;
          email?: string | null;
          created_at?: string | null;
          name?: string | null;
          avatar_url?: string | null;
        };
        Update: {
          id?: string;
          email?: string | null;
          created_at?: string | null;
          name?: string | null;
          avatar_url?: string | null;
        };
        Relationships: [];
      };
      workout_exercises: {
        Row: {
          id: string;
          workout_id: string | null;
          exercise_id: string | null;
          target_sets: number | null;
          target_reps: string | null;
          unilateral: boolean;
          target_rir: number | null;
          notes: string | null;
          position: number;
        };
        Insert: {
          id?: string;
          workout_id?: string | null;
          exercise_id?: string | null;
          target_sets?: number | null;
          target_reps?: string | null;
          unilateral?: boolean;
          target_rir?: number | null;
          notes?: string | null;
          position?: number;
        };
        Update: {
          id?: string;
          workout_id?: string | null;
          exercise_id?: string | null;
          target_sets?: number | null;
          target_reps?: string | null;
          unilateral?: boolean;
          target_rir?: number | null;
          notes?: string | null;
          position?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'workout_exercises_exercise_id_fkey';
            columns: ['exercise_id'];
            isOneToOne: false;
            referencedRelation: 'exercises';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'workout_exercises_workout_id_fkey';
            columns: ['workout_id'];
            isOneToOne: false;
            referencedRelation: 'workouts';
            referencedColumns: ['id'];
          },
        ];
      };
      workout_logs: {
        Row: {
          id: string;
          user_id: string | null;
          workout_id: string | null;
          date: string;
          notes: string | null;
          created_at: string | null;
          duration_seconds: number | null;
          mood: number | null;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          workout_id?: string | null;
          date?: string;
          notes?: string | null;
          created_at?: string | null;
          duration_seconds?: number | null;
          mood?: number | null;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          workout_id?: string | null;
          date?: string;
          notes?: string | null;
          created_at?: string | null;
          duration_seconds?: number | null;
          mood?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: 'workout_logs_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'workout_logs_workout_id_fkey';
            columns: ['workout_id'];
            isOneToOne: false;
            referencedRelation: 'workouts';
            referencedColumns: ['id'];
          },
        ];
      };
      workouts: {
        Row: {
          id: string;
          user_id: string | null;
          name: string;
          description: string | null;
          week: number | null;
          day: number | null;
          image_url: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          name: string;
          description?: string | null;
          week?: number | null;
          day?: number | null;
          image_url?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          name?: string;
          description?: string | null;
          week?: number | null;
          day?: number | null;
          image_url?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      create_workout: {
        Args: { p_name: string; p_exercises: Json };
        Returns: string;
      };
      log_workout: {
        Args: {
          p_workout_id: string;
          p_duration_seconds: number;
          p_sets: Json;
          p_date?: string | null;
          p_started_at?: string | null;
        };
        Returns: string;
      };
      reorder_workout_exercises: {
        Args: { p_workout_id: string; p_ids: string[] };
        Returns: undefined;
      };
      save_plan: {
        Args: { p_plan_id: string | null; p_name: string; p_goal: string; p_workout_ids: string[] };
        Returns: string;
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

type PublicSchema = Database['public'];

export type Tables<T extends keyof PublicSchema['Tables']> = PublicSchema['Tables'][T]['Row'];

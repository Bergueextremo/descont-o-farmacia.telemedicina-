export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      access_codes: {
        Row: {
          code: string
          created_at: string | null
          description: string | null
          expiration_date: string
          is_active: boolean | null
          seller_id: string | null
          updated_at: string | null
        }
        Insert: {
          code: string
          created_at?: string | null
          description?: string | null
          expiration_date: string
          is_active?: boolean | null
          seller_id?: string | null
          updated_at?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          description?: string | null
          expiration_date?: string
          is_active?: boolean | null
          seller_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "access_codes_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_prontuarios: {
        Row: {
          client_address: string | null
          client_cep: string | null
          client_cpf: string | null
          client_dob: string | null
          client_name: string
          client_phone: string | null
          client_rg: string | null
          created_at: string | null
          id: string
          partner_id: string | null
          payment_method: string | null
          procedure_description: string | null
          procedure_value: string | null
          signed: boolean | null
        }
        Insert: {
          client_address?: string | null
          client_cep?: string | null
          client_cpf?: string | null
          client_dob?: string | null
          client_name: string
          client_phone?: string | null
          client_rg?: string | null
          created_at?: string | null
          id?: string
          partner_id?: string | null
          payment_method?: string | null
          procedure_description?: string | null
          procedure_value?: string | null
          signed?: boolean | null
        }
        Update: {
          client_address?: string | null
          client_cep?: string | null
          client_cpf?: string | null
          client_dob?: string | null
          client_name?: string
          client_phone?: string | null
          client_rg?: string | null
          created_at?: string | null
          id?: string
          partner_id?: string | null
          payment_method?: string | null
          procedure_description?: string | null
          procedure_value?: string | null
          signed?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_prontuarios_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_clients: {
        Row: {
          birthdate: string | null
          cpf: string | null
          created_at: string | null
          email: string | null
          gender: string | null
          id: string
          name: string
          phone: string | null
          registration_source: string | null
          seller_id: string | null
        }
        Insert: {
          birthdate?: string | null
          cpf?: string | null
          created_at?: string | null
          email?: string | null
          gender?: string | null
          id?: string
          name: string
          phone?: string | null
          registration_source?: string | null
          seller_id?: string | null
        }
        Update: {
          birthdate?: string | null
          cpf?: string | null
          created_at?: string | null
          email?: string | null
          gender?: string | null
          id?: string
          name?: string
          phone?: string | null
          registration_source?: string | null
          seller_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seller_clients_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          address: string | null
          approval_status: string | null
          cep: string | null
          clube_certo_registered_at: string | null
          contract_url: string | null
          cpf: string
          dob: string | null
          email: string | null
          id: string
          name: string | null
          phone: string | null
          profile_type: string | null
          rg: string | null
          status: string | null
          trial_ends_at: string | null
        }
        Insert: {
          address?: string | null
          approval_status?: string | null
          cep?: string | null
          clube_certo_registered_at?: string | null
          contract_url?: string | null
          cpf: string
          dob?: string | null
          email?: string | null
          id?: string
          name?: string | null
          phone?: string | null
          profile_type?: string | null
          rg?: string | null
          status?: string | null
          trial_ends_at?: string | null
        }
        Update: {
          address?: string | null
          approval_status?: string | null
          cep?: string | null
          clube_certo_registered_at?: string | null
          contract_url?: string | null
          cpf?: string
          dob?: string | null
          email?: string | null
          id?: string
          name?: string | null
          phone?: string | null
          profile_type?: string | null
          rg?: string | null
          status?: string | null
          trial_ends_at?: string | null
        }
        Relationships: []
      }
    }
  }
}

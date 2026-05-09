import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      Portfolio: {
        Row: {
          id: string
          slug: string
          theme: string
          photoUrl: string | null
          vanityDomain: string | null
          editTokenHash: string | null
          rawData: any
          parsedData: any
          enhancedData: any
          githubData: any | null
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          slug: string
          theme?: string
          photoUrl?: string | null
          vanityDomain?: string | null
          editTokenHash?: string | null
          rawData?: any
          parsedData?: any
          enhancedData?: any
          githubData?: any | null
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          slug?: string
          theme?: string
          photoUrl?: string | null
          vanityDomain?: string | null
          editTokenHash?: string | null
          rawData?: any
          parsedData?: any
          enhancedData?: any
          githubData?: any | null
          createdAt?: string
          updatedAt?: string
        }
      }
      Experience: {
        Row: {
          id: string
          portfolioId: string
          title: string
          company: string
          startDate: string
          endDate: string | null
          description: string | null
          location: string | null
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          portfolioId: string
          title: string
          company: string
          startDate: string
          endDate?: string | null
          description?: string | null
          location?: string | null
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          portfolioId?: string
          title?: string
          company?: string
          startDate?: string
          endDate?: string | null
          description?: string | null
          location?: string | null
          createdAt?: string
          updatedAt?: string
        }
      }
      Education: {
        Row: {
          id: string
          portfolioId: string
          school: string
          degree: string | null
          field: string | null
          startDate: string
          endDate: string | null
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          portfolioId: string
          school: string
          degree?: string | null
          field?: string | null
          startDate: string
          endDate?: string | null
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          portfolioId?: string
          school?: string
          degree?: string | null
          field?: string | null
          startDate?: string
          endDate?: string | null
          createdAt?: string
          updatedAt?: string
        }
      }
      Project: {
        Row: {
          id: string
          portfolioId: string
          title: string
          description: string | null
          url: string | null
          startDate: string | null
          endDate: string | null
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          portfolioId: string
          title: string
          description?: string | null
          url?: string | null
          startDate?: string | null
          endDate?: string | null
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          portfolioId?: string
          title?: string
          description?: string | null
          url?: string | null
          startDate?: string | null
          endDate?: string | null
          createdAt?: string
          updatedAt?: string
        }
      }
      Certification: {
        Row: {
          id: string
          portfolioId: string
          name: string
          issuer: string | null
          date: string | null
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          portfolioId: string
          name: string
          issuer?: string | null
          date?: string | null
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          portfolioId?: string
          name?: string
          issuer?: string | null
          date?: string | null
          createdAt?: string
          updatedAt?: string
        }
      }
    }
  }
}

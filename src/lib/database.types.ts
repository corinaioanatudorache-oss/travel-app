export type Locale = "en" | "ro";
export type Region =
  | "Africa"
  | "Asia"
  | "Antarctica"
  | "Europe"
  | "North America"
  | "Oceania"
  | "South America"
  | "The Americas";

export type BlogPost = {
  id: string;
  translation_key: string;
  locale: Locale;
  slug: string;
  title: string;
  description: string;
  destination: string;
  region: Region;
  category: string;
  body_markdown: string;
  cover_image_url: string;
  cover_image_alt: string;
  is_featured: boolean;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      posts: {
        Row: BlogPost;
        Insert: Omit<BlogPost, "id" | "created_at" | "updated_at"> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["posts"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: {
      post_locale: Locale;
      post_region: Region;
    };
    CompositeTypes: { [_ in never]: never };
  };
};

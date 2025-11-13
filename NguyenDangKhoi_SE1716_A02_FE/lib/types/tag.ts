// Tag related types and interfaces

// Backend tag interface (from API)
export interface BackendTag {
  tagId?: number;
  tagName?: string;
  tagDescription?: string;
  id?: string;
  name?: string;
  description?: string;
}

// Frontend tag interface (transformed)
export interface Tag {
  id: string;
  name: string;
  description?: string;
}


export interface Essay {
  id: string;
  created_at: string;
  title: string;
  body: string;
  author_name: string;
  edit_token?: string; // Only available to the owner
}

export type ViewState = 'feed' | 'editor' | 'viewer' | 'edit-existing';

export interface LocalTokenMap {
  [essayId: string]: string;
}

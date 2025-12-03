export interface User {
  id: string;
  username: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
  profile?: Profile;
  permissions: Permissions;
}

export interface Profile {
  userId: string;
  firstName?: string;
  lastName?: string;
  avatarUrl?: string;
  bio?: string;
  location?: string;
  website?: string;
}

export interface Permissions {
  canView: boolean;
  canEdit: boolean;
  canDelete: boolean;
  isAdmin: boolean;
}
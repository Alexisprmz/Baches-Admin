export interface AppUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
}

export function appUserFromJson(json: Record<string, unknown>): AppUser {
  return {
    id: (json['id'] as string) ?? '',
    fullName: (json['fullName'] as string) ?? '',
    email: (json['email'] as string) ?? '',
    role: (json['role'] as string) ?? '',
  };
}

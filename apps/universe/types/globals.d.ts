// The session token's custom claims, set in Clerk under Sessions › Customize
// session token: { "role": "{{user.public_metadata.role}}" }.

export {};

declare global {
  interface CustomJwtSessionClaims {
    /** Unchecked: read it through parseRole. */
    role?: string | null;
  }
}

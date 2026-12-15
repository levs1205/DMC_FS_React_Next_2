/** Refresh token opaco: un valor aleatorio que se entrega al cliente y solo se guarda hasheado. */
export interface RefreshTokenGenerator {
  generate(): string;
  hash(token: string): string;
}

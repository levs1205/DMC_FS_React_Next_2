export interface RefreshTokenProps {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}

/**
 * Sesión persistida: un registro por login. Su `id` es el id de sesión que viaja en el
 * access token (claim `sid`), así el access token solo vale mientras el registro exista.
 * Solo se conoce el hash del refresh token: el valor real lo tiene únicamente el cliente.
 * No hay revocación: la sesión termina cuando su registro se elimina (logout) o expira.
 */
export class RefreshToken {
  readonly id: string;
  readonly userId: string;
  readonly tokenHash: string;
  readonly expiresAt: Date;

  private constructor(props: RefreshTokenProps) {
    this.id = props.id;
    this.userId = props.userId;
    this.tokenHash = props.tokenHash;
    this.expiresAt = props.expiresAt;
  }

  static restore(props: RefreshTokenProps): RefreshToken {
    return new RefreshToken(props);
  }

  static expirationFrom(ttlSeconds: number, now = new Date()): Date {
    return new Date(now.getTime() + ttlSeconds * 1000);
  }

  isExpired(now = new Date()): boolean {
    return this.expiresAt.getTime() <= now.getTime();
  }
}

export interface PasswordHasher {
  hash(password: string): Promise<string>;
  /**
   * Compara en tiempo constante. Con `hash` null (el usuario no existe) igual hace el
   * mismo trabajo y devuelve false, para no revelar por tiempo de respuesta qué correos existen.
   */
  verify(password: string, hash: string | null): Promise<boolean>;
}

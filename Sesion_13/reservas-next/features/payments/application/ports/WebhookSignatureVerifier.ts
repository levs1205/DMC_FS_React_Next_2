export interface WebhookSignature {
  /** Header x-signature: "ts=<timestamp>,v1=<hash>". */
  signature: string | null;
  /** Header x-request-id. */
  requestId: string | null;
  /** Id del recurso notificado (query param data.id). */
  dataId: string | null;
}

/** Comprueba que una notificación la envió el proveedor y no un tercero. */
export interface WebhookSignatureVerifier {
  verify(input: WebhookSignature): boolean;
}

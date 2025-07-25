import { nanoid } from 'nanoid'
import { Client } from '@upstash/qstash'

/**
 * QStash publish/verify helper layer.
 * Keeps all QStash interaction in one place so we can mock it in tests and
 * switch transports later if necessary.
 */
export class QStashService {
  private client: Client

  constructor() {
    // QStash client uses env vars for credentials.
    this.client = new Client()
  }

  /**
   * Publish a JSON payload to the given destination URL using QStash.
   * Returns the QStash message ID.
   */
  async publish<T extends Record<string, unknown>>(opts: {
    url: string
    body: T
    delay?: number
    retries?: number
  }): Promise<string> {
    const { url, body, delay, retries = 5 } = opts

    const res = await this.client.publishJSON({
      url,
      body,
      delay,
      retries,
      idempotencyKey: nanoid(),
    })

    if (!res.messageId) {
      throw new Error('Failed to publish QStash job – no message id returned')
    }

    return res.messageId
  }
}

/**
 * Verify the Upstash signature of an incoming webhook request.
 * Throws an error if verification fails.
 */
export async function assertQStashSignature(request: Request) {
  const signature = request.headers.get('Upstash-Signature')
  if (!signature) {
    throw new Error('Missing Upstash-Signature header')
  }

  const rawBody = await request.clone().text()
  const client = new Client()
  const isValid = client.verify({ signature, body: rawBody })
  if (!isValid) {
    throw new Error('Invalid QStash request signature')
  }
}

// Shared singleton – stateless, safe for edge/ISR.
export const qstash = new QStashService()

import { Inject, Injectable, Logger, type OnModuleInit } from "@nestjs/common";
import nodemailer, { type Transporter } from "nodemailer";
import { ENV, type Env } from "../config/env.js";
import { JobsService } from "../jobs/jobs.service.js";
import { templates } from "./templates.js";

export interface SentMail {
  to: string;
  subject: string;
  text: string;
}

/** Error codes only: a nodemailer message can carry the recipient address. */
function errorCode(err: unknown): string {
  const { code, responseCode } = (err ?? {}) as { code?: string; responseCode?: number };
  return [code, responseCode].filter(Boolean).join("/") || "UNKNOWN";
}

/**
 * Emails are queued as jobs and sent by the worker, so a slow or failing SMTP
 * server never slows down a request, and failed sends are retried.
 */
@Injectable()
export class MailService implements OnModuleInit {
  private readonly log = new Logger("Mail");
  private readonly transport: Transporter | null;
  /** Test/dev outbox (only used when no SMTP server is configured). */
  static readonly outbox: SentMail[] = [];

  constructor(
    @Inject(ENV) private readonly env: Env,
    private readonly jobs: JobsService,
  ) {
    this.transport = createTransport(env);
    jobs.register("email", async (payload) => {
      await this.deliver(String(payload.to), String(payload.template), (payload.data as Record<string, unknown>) ?? {});
    });
  }

  /** Catches a bad host or app password at boot instead of on the first real send. */
  async onModuleInit() {
    if (!this.transport) {
      this.log.warn("No SMTP server configured — emails go to the dev outbox");
      return;
    }
    try {
      await this.transport.verify();
      this.log.log(`SMTP ready (${this.env.SMTP_USER ? `${this.env.SMTP_HOST}:${this.env.SMTP_PORT}` : "SMTP_URL"})`);
    } catch (err) {
      // Not fatal: the server may just be briefly unreachable, and sends are retried by the queue.
      this.log.error(`SMTP verification failed: ${errorCode(err)}`);
    }
  }

  /** `Name <address>` from the discrete values, falling back to MAIL_FROM. */
  private get from(): string | { name: string; address: string } {
    const { SMTP_FROM_EMAIL, SMTP_FROM_NAME, MAIL_FROM } = this.env;
    if (!SMTP_FROM_EMAIL) return MAIL_FROM;
    return SMTP_FROM_NAME ? { name: SMTP_FROM_NAME, address: SMTP_FROM_EMAIL } : SMTP_FROM_EMAIL;
  }

  queue(to: string, template: keyof typeof templates, data: Record<string, unknown> = {}, opts: { dedupeKey?: string } = {}) {
    return this.jobs.enqueue("email", { to, template, data }, opts);
  }

  async deliver(to: string, template: string, data: Record<string, unknown>) {
    const render = templates[template];
    if (!render) throw new Error(`Unknown email template "${template}"`);
    const mail = render(data);
    if (!this.transport) {
      MailService.outbox.push({ to, subject: mail.subject, text: mail.text });
      if (MailService.outbox.length > 200) MailService.outbox.shift();
      // Links are printed only outside production, to make local testing possible.
      if (this.env.NODE_ENV === "development") this.log.log(`[dev mail] to=${to} subject="${mail.subject}"\n${mail.text}`);
      return;
    }
    // Throwing makes the job queue retry with backoff (a permanent rejection ends up as a failed job).
    await this.transport.sendMail({ from: this.from, to, subject: mail.subject, html: mail.html, text: mail.text });
  }
}

function createTransport(env: Env): Transporter | null {
  if (env.SMTP_USER && env.SMTP_PASS) {
    // Host/port only: nodemailer's `service` presets silently override them.
    return nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      // An explicit SMTP_SECURE wins (including false); otherwise infer from the port.
      secure: env.SMTP_SECURE ?? env.SMTP_PORT === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
      pool: true,
      maxConnections: 5,
      maxMessages: 100,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 30_000,
    });
  }
  return env.SMTP_URL ? nodemailer.createTransport(env.SMTP_URL) : null;
}

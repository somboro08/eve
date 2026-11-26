declare module "nodemailer" {
  type Transporter = {
    sendMail(message: Record<string, unknown>): Promise<{ messageId?: string }>;
  };

  type CreateTransportOptions = Record<string, unknown>;

  const nodemailer: {
    createTransport(options: CreateTransportOptions): Transporter;
  };

  export default nodemailer;
}

import { Resend } from 'resend';

// Email configuration
const FROM_EMAIL = process.env.EMAIL_FROM || 'noreply@gonjiu.app';
const APP_URL = process.env.APP_URL || 'http://localhost:8081';

// Lazy initialization of Resend client (after dotenv loads)
function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error('RESEND_API_KEY is not configured');
  }
  return new Resend(apiKey);
}

/**
 * Send password setup email to user
 * @param email - User email address
 * @param verificationLink - Full Supabase verification link (or token if legacy format)
 * @param fullName - User full name (optional)
 */
export async function sendPasswordSetupEmail(
  email: string,
  verificationLink: string,
  fullName?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!process.env.RESEND_API_KEY) {
      console.error('RESEND_API_KEY not configured');
      return { success: false, error: 'Email service not configured' };
    }

    // Use our own link directly (no Supabase verification needed)
    // Format: http://localhost:8081/set-password?token=...
    const recoveryUrl = verificationLink;

    const firstName = fullName ? fullName.split(' ')[0] : '';
    const resend = getResendClient();

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: 'Crie sua senha - Gonjiu',
      html: `
        <!DOCTYPE html>
        <html dir="ltr" lang="pt-BR">
          <head>
            <meta content="text/html; charset=UTF-8" http-equiv="Content-Type"/>
            <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
            <meta name="x-apple-disable-message-reformatting"/>
            <title>Crie sua senha - Gonjiu</title>
          </head>
          <body style="background-color:rgb(255,255,255);font-family:ui-sans-serif, system-ui, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji';color:rgb(12,13,20)">
            <table align="center" width="100%" border="0" cellPadding="0" cellSpacing="0" role="presentation" style="padding-left:1.5rem;padding-right:1.5rem;padding-bottom:3rem;padding-top:1.25rem;max-width:37.5em">
              <tbody>
                <tr style="width:100%">
                  <td>
                    <!-- Logo -->
                    <div style="text-align:left;margin-bottom:2rem">
                      <h1 style="font-size:1.875rem;line-height:2.25rem;font-weight:500;margin:0;color:rgb(12,13,20)">Gonjiu</h1>
                    </div>
                    
                    <!-- Title -->
                    <h1 style="margin-top:0;font-size:1.875rem;line-height:2.25rem;font-weight:500;color:rgb(12,13,20)">
                      ${firstName ? `Olá, ${firstName}!` : 'Olá!'}
                    </h1>
                    
                    <!-- Content -->
                    <table align="center" width="100%" border="0" cellPadding="0" cellSpacing="0" role="presentation" style="margin-bottom:2rem">
                      <tbody>
                        <tr>
                          <td>
                            <p style="font-size:14px;line-height:24px;margin:16px 0;color:rgb(12,13,20)">
                              Você foi cadastrado na Gonjiu. Para acessar sua conta, você precisa criar uma senha.
                            </p>
                            <p style="font-size:14px;line-height:24px;margin:16px 0;color:rgb(12,13,20)">
                              Clique no botão abaixo para criar sua senha:
                            </p>
                            
                            <!-- Button -->
                            <div style="text-align:left;margin:24px 0">
                              <a href="${recoveryUrl}" style="display:inline-block;background-color:rgb(12,13,20);color:rgb(255,255,255);text-decoration:none;padding:12px 24px;border-radius:8px;font-size:14px;font-weight:500;line-height:20px">
                                Criar Senha
                              </a>
                            </div>
                            
                            <p style="font-size:14px;line-height:24px;margin:16px 0;color:rgb(12,13,20)">
                              Ou copie e cole este link no seu navegador:
                            </p>
                            <p style="font-size:12px;line-height:16px;margin:8px 0;color:rgb(107,114,128);word-break:break-all">
                              ${recoveryUrl}
                            </p>
                            
                            <p style="font-size:14px;line-height:24px;margin:16px 0;color:rgb(107,114,128)">
                              ⚠️ Este link expira em 1 hora por motivos de segurança.
                            </p>
                            <p style="font-size:14px;line-height:24px;margin:16px 0;color:rgb(107,114,128)">
                              Se você não solicitou este email, pode ignorá-lo com segurança.
                            </p>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                    
                    <!-- Footer -->
                    <table align="center" width="100%" border="0" cellPadding="0" cellSpacing="0" role="presentation">
                      <tbody>
                        <tr>
                          <td>
                            <hr style="margin-bottom:1rem;border-color:rgb(221,221,221);width:100%;border:none;border-top:1px solid #eaeaea"/>
                            <p style="margin-bottom:0px;margin-top:0.25rem;font-size:0.75rem;line-height:1rem;margin:16px 0;color:rgb(107,114,128)">
                              Gonjiu
                            </p>
                            <div style="font-size:0.75rem;line-height:1rem;margin-top:8px">
                              <a href="${APP_URL}" style="color:rgb(137,4,255);text-decoration-line:none" target="_blank">Home</a>
                              <span> | </span>
                              <a href="${APP_URL}/login" style="color:rgb(137,4,255);text-decoration-line:none" target="_blank">Login</a>
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>
              </tbody>
            </table>
          </body>
        </html>
      `,
      text: `
Olá${firstName ? `, ${firstName}` : ''}!

Você foi cadastrado na Gonjiu. Para acessar sua conta, você precisa criar uma senha.

Clique no link abaixo para criar sua senha:
${recoveryUrl}

Este link expira em 1 hora por motivos de segurança.

Se você não solicitou este email, pode ignorá-lo com segurança.

© ${new Date().getFullYear()} Gonjiu. Todos os direitos reservados.
      `.trim(),
    });

    if (error) {
      console.error('Resend error:', error);
      return { success: false, error: error.message };
    }

    console.log('Password setup email sent successfully:', data?.id);
    return { success: true };
  } catch (error) {
    console.error('Error sending password setup email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Send OTP code email to user
 * @param email - User email address
 * @param code - 6-digit OTP code
 * @param fullName - User full name (optional)
 */
export async function sendOTPEmail(
  email: string,
  code: string,
  fullName?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!process.env.RESEND_API_KEY) {
      console.error('RESEND_API_KEY not configured');
      return { success: false, error: 'Email service not configured' };
    }

    const firstName = fullName ? fullName.split(' ')[0] : '';
    const resend = getResendClient();

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: 'Seu código de acesso - Gonjiu',
      html: `
        <!DOCTYPE html>
        <html dir="ltr" lang="pt-BR">
          <head>
            <meta content="text/html; charset=UTF-8" http-equiv="Content-Type"/>
            <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
            <meta name="x-apple-disable-message-reformatting"/>
            <title>Seu código de acesso - Gonjiu</title>
          </head>
          <body style="background-color:rgb(255,255,255);font-family:ui-sans-serif, system-ui, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji';color:rgb(12,13,20)">
            <table align="center" width="100%" border="0" cellPadding="0" cellSpacing="0" role="presentation" style="padding-left:1.5rem;padding-right:1.5rem;padding-bottom:3rem;padding-top:1.25rem;max-width:37.5em">
              <tbody>
                <tr style="width:100%">
                  <td>
                    <!-- Logo -->
                    <div style="text-align:left;margin-bottom:2rem">
                      <h1 style="font-size:1.875rem;line-height:2.25rem;font-weight:500;margin:0;color:rgb(12,13,20)">Gonjiu</h1>
                    </div>
                    
                    <!-- Title -->
                    <h1 style="margin-top:0;font-size:1.875rem;line-height:2.25rem;font-weight:500;color:rgb(12,13,20)">
                      ${firstName ? `Olá, ${firstName}!` : 'Olá!'}
                    </h1>
                    
                    <!-- Content -->
                    <table align="center" width="100%" border="0" cellPadding="0" cellSpacing="0" role="presentation" style="margin-bottom:2rem">
                      <tbody>
                        <tr>
                          <td>
                            <p style="font-size:14px;line-height:24px;margin:16px 0;color:rgb(12,13,20)">
                              Seu código de acesso é:
                            </p>
                            
                            <!-- OTP Code -->
                            <div style="text-align:left;margin:24px 0">
                              <div style="display:inline-block;background-color:rgb(12,13,20);color:rgb(255,255,255);padding:16px 32px;border-radius:8px;font-size:32px;font-weight:600;letter-spacing:8px;font-family:monospace">
                                ${code}
                              </div>
                            </div>
                            
                            <p style="font-size:14px;line-height:24px;margin:16px 0;color:rgb(107,114,128)">
                              ⚠️ Este código expira em 10 minutos.
                            </p>
                            <p style="font-size:14px;line-height:24px;margin:16px 0;color:rgb(107,114,128)">
                              Se você não solicitou este código, ignore este email.
                            </p>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                    
                    <!-- Footer -->
                    <table align="center" width="100%" border="0" cellPadding="0" cellSpacing="0" role="presentation">
                      <tbody>
                        <tr>
                          <td>
                            <hr style="margin-bottom:1rem;border-color:rgb(221,221,221);width:100%;border:none;border-top:1px solid #eaeaea"/>
                            <p style="margin-bottom:0px;margin-top:0.25rem;font-size:0.75rem;line-height:1rem;margin:16px 0;color:rgb(107,114,128)">
                              Gonjiu
                            </p>
                            <div style="font-size:0.75rem;line-height:1rem;margin-top:8px">
                              <a href="${APP_URL}" style="color:rgb(137,4,255);text-decoration-line:none" target="_blank">Home</a>
                              <span> | </span>
                              <a href="${APP_URL}/login" style="color:rgb(137,4,255);text-decoration-line:none" target="_blank">Login</a>
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>
              </tbody>
            </table>
          </body>
        </html>
      `,
      text: `
Olá${firstName ? `, ${firstName}` : ''}!

Seu código de acesso é:

${code}

Este código expira em 10 minutos.

Se você não solicitou este código, ignore este email.

© ${new Date().getFullYear()} Gonjiu. Todos os direitos reservados.
      `.trim(),
    });

    if (error) {
      console.error('Resend error:', error);
      return { success: false, error: error.message };
    }

    console.log('OTP email sent successfully:', data?.id);
    return { success: true };
  } catch (error) {
    console.error('Error sending OTP email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Send password reset email to user (DEPRECATED - usar OTP)
 * @param email - User email address
 * @param token - Recovery token from Supabase
 * @param fullName - User full name (optional)
 */
export async function sendPasswordResetEmail(
  email: string,
  token: string,
  fullName?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!process.env.RESEND_API_KEY) {
      console.error('RESEND_API_KEY not configured');
      return { success: false, error: 'Email service not configured' };
    }

    const recoveryUrl = `${APP_URL}/reset-password?access_token=${encodeURIComponent(token)}&type=recovery`;
    const firstName = fullName ? fullName.split(' ')[0] : '';
    const resend = getResendClient();

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: 'Redefinir senha - Gonjiu',
      html: `
        <!DOCTYPE html>
        <html dir="ltr" lang="pt-BR">
          <head>
            <meta content="text/html; charset=UTF-8" http-equiv="Content-Type"/>
            <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
            <meta name="x-apple-disable-message-reformatting"/>
            <title>Redefinir senha - Gonjiu</title>
          </head>
          <body style="background-color:rgb(255,255,255);font-family:ui-sans-serif, system-ui, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji';color:rgb(12,13,20)">
            <table align="center" width="100%" border="0" cellPadding="0" cellSpacing="0" role="presentation" style="padding-left:1.5rem;padding-right:1.5rem;padding-bottom:3rem;padding-top:1.25rem;max-width:37.5em">
              <tbody>
                <tr style="width:100%">
                  <td>
                    <!-- Logo -->
                    <div style="text-align:left;margin-bottom:2rem">
                      <h1 style="font-size:1.875rem;line-height:2.25rem;font-weight:500;margin:0;color:rgb(12,13,20)">Gonjiu</h1>
                    </div>
                    
                    <!-- Title -->
                    <h1 style="margin-top:0;font-size:1.875rem;line-height:2.25rem;font-weight:500;color:rgb(12,13,20)">
                      ${firstName ? `Olá, ${firstName}!` : 'Olá!'}
                    </h1>
                    
                    <!-- Content -->
                    <table align="center" width="100%" border="0" cellPadding="0" cellSpacing="0" role="presentation" style="margin-bottom:2rem">
                      <tbody>
                        <tr>
                          <td>
                            <p style="font-size:14px;line-height:24px;margin:16px 0;color:rgb(12,13,20)">
                              Recebemos uma solicitação para redefinir a senha da sua conta.
                            </p>
                            <p style="font-size:14px;line-height:24px;margin:16px 0;color:rgb(12,13,20)">
                              Clique no botão abaixo para criar uma nova senha:
                            </p>
                            
                            <!-- Button -->
                            <div style="text-align:left;margin:24px 0">
                              <a href="${recoveryUrl}" style="display:inline-block;background-color:rgb(12,13,20);color:rgb(255,255,255);text-decoration:none;padding:12px 24px;border-radius:8px;font-size:14px;font-weight:500;line-height:20px">
                                Redefinir Senha
                              </a>
                            </div>
                            
                            <p style="font-size:14px;line-height:24px;margin:16px 0;color:rgb(12,13,20)">
                              Ou copie e cole este link no seu navegador:
                            </p>
                            <p style="font-size:12px;line-height:16px;margin:8px 0;color:rgb(107,114,128);word-break:break-all">
                              ${recoveryUrl}
                            </p>
                            
                            <p style="font-size:14px;line-height:24px;margin:16px 0;color:rgb(107,114,128)">
                              ⚠️ Este link expira em 1 hora por motivos de segurança.
                            </p>
                            <p style="font-size:14px;line-height:24px;margin:16px 0;color:rgb(107,114,128)">
                              Se você não solicitou a redefinição de senha, ignore este email. Sua senha permanecerá a mesma.
                            </p>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                    
                    <!-- Footer -->
                    <table align="center" width="100%" border="0" cellPadding="0" cellSpacing="0" role="presentation">
                      <tbody>
                        <tr>
                          <td>
                            <hr style="margin-bottom:1rem;border-color:rgb(221,221,221);width:100%;border:none;border-top:1px solid #eaeaea"/>
                            <p style="margin-bottom:0px;margin-top:0.25rem;font-size:0.75rem;line-height:1rem;margin:16px 0;color:rgb(107,114,128)">
                              Gonjiu
                            </p>
                            <div style="font-size:0.75rem;line-height:1rem;margin-top:8px">
                              <a href="${APP_URL}" style="color:rgb(137,4,255);text-decoration-line:none" target="_blank">Home</a>
                              <span> | </span>
                              <a href="${APP_URL}/login" style="color:rgb(137,4,255);text-decoration-line:none" target="_blank">Login</a>
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>
              </tbody>
            </table>
          </body>
        </html>
      `,
      text: `
Olá${firstName ? `, ${firstName}` : ''}!

Recebemos uma solicitação para redefinir a senha da sua conta.

Clique no link abaixo para criar uma nova senha:
${recoveryUrl}

Este link expira em 1 hora por motivos de segurança.

Se você não solicitou a redefinição de senha, ignore este email. Sua senha permanecerá a mesma.

© ${new Date().getFullYear()} Gonjiu. Todos os direitos reservados.
      `.trim(),
    });

    if (error) {
      console.error('Resend error:', error);
      return { success: false, error: error.message };
    }

    console.log('Password reset email sent successfully:', data?.id);
    return { success: true };
  } catch (error) {
    console.error('Error sending password reset email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Send invoice reminder email
 * @param email - User email address
 * @param invoiceAmount - Invoice amount in cents
 * @param dueDate - Invoice due date
 * @param fullName - User full name (optional)
 * @param daysUntilDue - Days until due date (negative if overdue)
 */
export async function sendInvoiceReminderEmail(
  email: string,
  invoiceAmount: number,
  dueDate: string,
  fullName?: string,
  daysUntilDue?: number
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!process.env.RESEND_API_KEY) {
      console.error('RESEND_API_KEY not configured');
      return { success: false, error: 'Email service not configured' };
    }

    const firstName = fullName ? fullName.split(' ')[0] : '';
    const amount = (invoiceAmount / 100).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
    const dueDateFormatted = new Date(dueDate).toLocaleDateString('pt-BR');
    const isOverdue = daysUntilDue !== undefined && daysUntilDue < 0;
    const subject = isOverdue
      ? `⚠️ Fatura vencida - ${amount} - Gonjiu`
      : `Lembrete: Fatura vencendo em ${daysUntilDue} dia${daysUntilDue !== 1 ? 's' : ''} - Gonjiu`;

    const resend = getResendClient();

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject,
      html: `
        <!DOCTYPE html>
        <html dir="ltr" lang="pt-BR">
          <head>
            <meta content="text/html; charset=UTF-8" http-equiv="Content-Type"/>
            <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
            <title>${isOverdue ? 'Fatura Vencida' : 'Lembrete de Fatura'} - Gonjiu</title>
          </head>
          <body style="background-color:rgb(255,255,255);font-family:ui-sans-serif, system-ui, sans-serif;color:rgb(12,13,20)">
            <table align="center" width="100%" border="0" cellPadding="0" cellSpacing="0" role="presentation" style="padding:1.5rem;max-width:37.5em">
              <tbody>
                <tr>
                  <td>
                    <div style="text-align:left;margin-bottom:2rem">
                      <h1 style="font-size:1.875rem;font-weight:500;margin:0;color:rgb(12,13,20)">Gonjiu</h1>
                    </div>
                    
                    <h1 style="margin-top:0;font-size:1.875rem;font-weight:500;color:rgb(12,13,20)">
                      ${firstName ? `Olá, ${firstName}!` : 'Olá!'}
                    </h1>
                    
                    <div style="margin-bottom:2rem">
                      <p style="font-size:14px;line-height:24px;margin:16px 0;color:rgb(12,13,20)">
                        ${isOverdue ? 'Sua fatura está vencida.' : `Lembrete: sua fatura vence em ${daysUntilDue} dia${daysUntilDue !== 1 ? 's' : ''}.`}
                      </p>
                      
                      <div style="background-color:${isOverdue ? '#FEF2F2' : '#F0F9FF'};border-left:4px solid ${isOverdue ? '#EF4444' : '#3B82F6'};padding:16px;margin:24px 0;border-radius:4px">
                        <p style="margin:0;font-size:16px;font-weight:600;color:rgb(12,13,20)">
                          Valor: ${amount}
                        </p>
                        <p style="margin:8px 0 0 0;font-size:14px;color:rgb(107,114,128)">
                          Vencimento: ${dueDateFormatted}
                        </p>
                        ${isOverdue ? `<p style="margin:8px 0 0 0;font-size:14px;color:#EF4444;font-weight:600">Vencida há ${Math.abs(daysUntilDue || 0)} dia${Math.abs(daysUntilDue || 0) !== 1 ? 's' : ''}</p>` : ''}
                      </div>
                      
                      <p style="font-size:14px;line-height:24px;margin:16px 0;color:rgb(12,13,20)">
                        Acesse o app para visualizar os detalhes e realizar o pagamento.
                      </p>
                    </div>
                    
                    <hr style="margin:2rem 0;border:none;border-top:1px solid #eaeaea"/>
                    <p style="font-size:12px;color:rgb(107,114,128);margin:0">
                      Gonjiu - Gestão de Academias de Jiu-Jitsu
                    </p>
                  </td>
                </tr>
              </tbody>
            </table>
          </body>
        </html>
      `,
      text: `
${firstName ? `Olá, ${firstName}!` : 'Olá!'}

${isOverdue ? 'Sua fatura está vencida.' : `Lembrete: sua fatura vence em ${daysUntilDue} dia${daysUntilDue !== 1 ? 's' : ''}.`}

Valor: ${amount}
Vencimento: ${dueDateFormatted}
${isOverdue ? `Vencida há ${Math.abs(daysUntilDue || 0)} dia${Math.abs(daysUntilDue || 0) !== 1 ? 's' : ''}` : ''}

Acesse o app para visualizar os detalhes e realizar o pagamento.

© ${new Date().getFullYear()} Gonjiu. Todos os direitos reservados.
      `.trim(),
    });

    if (error) {
      console.error('Resend error:', error);
      return { success: false, error: error.message };
    }

    console.log('Invoice reminder email sent successfully:', data?.id);
    return { success: true };
  } catch (error) {
    console.error('Error sending invoice reminder email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Send class reminder email
 * @param email - User email address
 * @param className - Class name
 * @param classDate - Class date
 * @param classTime - Class time
 * @param fullName - User full name (optional)
 */
export async function sendClassReminderEmail(
  email: string,
  className: string,
  classDate: string,
  classTime: string,
  fullName?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!process.env.RESEND_API_KEY) {
      console.error('RESEND_API_KEY not configured');
      return { success: false, error: 'Email service not configured' };
    }

    const firstName = fullName ? fullName.split(' ')[0] : '';
    const classDateFormatted = new Date(classDate).toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });

    const resend = getResendClient();

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: `Lembrete: Aula ${className} - Gonjiu`,
      html: `
        <!DOCTYPE html>
        <html dir="ltr" lang="pt-BR">
          <head>
            <meta content="text/html; charset=UTF-8" http-equiv="Content-Type"/>
            <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
            <title>Lembrete de Aula - Gonjiu</title>
          </head>
          <body style="background-color:rgb(255,255,255);font-family:ui-sans-serif, system-ui, sans-serif;color:rgb(12,13,20)">
            <table align="center" width="100%" border="0" cellPadding="0" cellSpacing="0" role="presentation" style="padding:1.5rem;max-width:37.5em">
              <tbody>
                <tr>
                  <td>
                    <div style="text-align:left;margin-bottom:2rem">
                      <h1 style="font-size:1.875rem;font-weight:500;margin:0;color:rgb(12,13,20)">Gonjiu</h1>
                    </div>
                    
                    <h1 style="margin-top:0;font-size:1.875rem;font-weight:500;color:rgb(12,13,20)">
                      ${firstName ? `Olá, ${firstName}!` : 'Olá!'}
                    </h1>
                    
                    <div style="margin-bottom:2rem">
                      <p style="font-size:14px;line-height:24px;margin:16px 0;color:rgb(12,13,20)">
                        Lembrete: você tem uma aula chegando!
                      </p>
                      
                      <div style="background-color:#F0F9FF;border-left:4px solid #3B82F6;padding:16px;margin:24px 0;border-radius:4px">
                        <p style="margin:0;font-size:16px;font-weight:600;color:rgb(12,13,20)">
                          ${className}
                        </p>
                        <p style="margin:8px 0 0 0;font-size:14px;color:rgb(107,114,128)">
                          ${classDateFormatted} às ${classTime}
                        </p>
                      </div>
                      
                      <p style="font-size:14px;line-height:24px;margin:16px 0;color:rgb(12,13,20)">
                        Não esqueça de fazer o check-in quando chegar na academia!
                      </p>
                    </div>
                    
                    <hr style="margin:2rem 0;border:none;border-top:1px solid #eaeaea"/>
                    <p style="font-size:12px;color:rgb(107,114,128);margin:0">
                      Gonjiu - Gestão de Academias de Jiu-Jitsu
                    </p>
                  </td>
                </tr>
              </tbody>
            </table>
          </body>
        </html>
      `,
      text: `
${firstName ? `Olá, ${firstName}!` : 'Olá!'}

Lembrete: você tem uma aula chegando!

${className}
${classDateFormatted} às ${classTime}

Não esqueça de fazer o check-in quando chegar na academia!

© ${new Date().getFullYear()} Gonjiu. Todos os direitos reservados.
      `.trim(),
    });

    if (error) {
      console.error('Resend error:', error);
      return { success: false, error: error.message };
    }

    console.log('Class reminder email sent successfully:', data?.id);
    return { success: true };
  } catch (error) {
    console.error('Error sending class reminder email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Send graduation notification email
 * @param email - User email address
 * @param graduationLevel - New graduation level
 * @param fullName - User full name (optional)
 * @param isGuardian - If true, this is for a guardian (their child graduated)
 * @param studentName - Student name (if isGuardian is true)
 */
export async function sendGraduationNotificationEmail(
  email: string,
  graduationLevel: string,
  fullName?: string,
  isGuardian: boolean = false,
  studentName?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!process.env.RESEND_API_KEY) {
      console.error('RESEND_API_KEY not configured');
      return { success: false, error: 'Email service not configured' };
    }

    const firstName = fullName ? fullName.split(' ')[0] : '';
    const subject = isGuardian
      ? `🎉 ${studentName || 'Seu filho'} foi graduado para ${graduationLevel}! - Gonjiu`
      : `🎉 Parabéns! Você foi graduado para ${graduationLevel}! - Gonjiu`;

    const resend = getResendClient();

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject,
      html: `
        <!DOCTYPE html>
        <html dir="ltr" lang="pt-BR">
          <head>
            <meta content="text/html; charset=UTF-8" http-equiv="Content-Type"/>
            <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
            <title>Graduação - Gonjiu</title>
          </head>
          <body style="background-color:rgb(255,255,255);font-family:ui-sans-serif, system-ui, sans-serif;color:rgb(12,13,20)">
            <table align="center" width="100%" border="0" cellPadding="0" cellSpacing="0" role="presentation" style="padding:1.5rem;max-width:37.5em">
              <tbody>
                <tr>
                  <td>
                    <div style="text-align:left;margin-bottom:2rem">
                      <h1 style="font-size:1.875rem;font-weight:500;margin:0;color:rgb(12,13,20)">Gonjiu</h1>
                    </div>
                    
                    <h1 style="margin-top:0;font-size:1.875rem;font-weight:500;color:rgb(12,13,20)">
                      ${firstName ? `Olá, ${firstName}!` : 'Olá!'}
                    </h1>
                    
                    <div style="margin-bottom:2rem">
                      <p style="font-size:14px;line-height:24px;margin:16px 0;color:rgb(12,13,20)">
                        ${isGuardian ? `Temos uma ótima notícia! ${studentName || 'Seu filho'} foi graduado!` : 'Parabéns! Você foi graduado!'}
                      </p>
                      
                      <div style="background-color:#F0FDF4;border-left:4px solid #10B981;padding:16px;margin:24px 0;border-radius:4px">
                        <p style="margin:0;font-size:16px;font-weight:600;color:rgb(12,13,20)">
                          🎉 Nova Graduação: ${graduationLevel}
                        </p>
                      </div>
                      
                      <p style="font-size:14px;line-height:24px;margin:16px 0;color:rgb(12,13,20)">
                        ${isGuardian ? 'Acesse o app para ver os detalhes da graduação.' : 'Acesse o app para ver seu progresso e histórico de graduações.'}
                      </p>
                    </div>
                    
                    <hr style="margin:2rem 0;border:none;border-top:1px solid #eaeaea"/>
                    <p style="font-size:12px;color:rgb(107,114,128);margin:0">
                      Gonjiu - Gestão de Academias de Jiu-Jitsu
                    </p>
                  </td>
                </tr>
              </tbody>
            </table>
          </body>
        </html>
      `,
      text: `
${firstName ? `Olá, ${firstName}!` : 'Olá!'}

${isGuardian ? `Temos uma ótima notícia! ${studentName || 'Seu filho'} foi graduado!` : 'Parabéns! Você foi graduado!'}

🎉 Nova Graduação: ${graduationLevel}

${isGuardian ? 'Acesse o app para ver os detalhes da graduação.' : 'Acesse o app para ver seu progresso e histórico de graduações.'}

© ${new Date().getFullYear()} Gonjiu. Todos os direitos reservados.
      `.trim(),
    });

    if (error) {
      console.error('Resend error:', error);
      return { success: false, error: error.message };
    }

    console.log('Graduation notification email sent successfully:', data?.id);
    return { success: true };
  } catch (error) {
    console.error('Error sending graduation notification email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Send retention email to absent student
 * @param email - Student email address
 * @param fullName - Student full name
 * @param daysSinceLastCheckIn - Days since last check-in (null if never)
 * @param subject - Email subject
 * @param message - Custom message body
 * @param nextClassInfo - Next class information (optional)
 */
export async function sendRetentionEmail(
  email: string,
  fullName: string,
  daysSinceLastCheckIn: number | null,
  subject: string,
  message: string,
  nextClassInfo?: { name: string; date: string; time: string } | null
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!process.env.RESEND_API_KEY) {
      console.error('RESEND_API_KEY not configured');
      return { success: false, error: 'Email service not configured' };
    }

    const firstName = fullName ? fullName.split(' ')[0] : '';
    const daysText =
      daysSinceLastCheckIn !== null
        ? `${daysSinceLastCheckIn} ${daysSinceLastCheckIn === 1 ? 'dia' : 'dias'}`
        : 'algum tempo';

    // Format next class info if available
    let nextClassSection = '';
    if (nextClassInfo) {
      const classDate = new Date(nextClassInfo.date).toLocaleDateString(
        'pt-BR',
        {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
        }
      );
      nextClassSection = `
        <div style="background-color:#F0F9FF;border-left:4px solid #3B82F6;padding:16px;margin:24px 0;border-radius:4px">
          <p style="margin:0;font-size:16px;font-weight:600;color:rgb(12,13,20)">
            ${nextClassInfo.name}
          </p>
          <p style="margin:8px 0 0 0;font-size:14px;color:rgb(107,114,128)">
            ${classDate} às ${nextClassInfo.time}
          </p>
        </div>
      `;
    }

    const resend = getResendClient();

    // Replace placeholders in message
    let processedMessage = message
      .replace(/\[Nome\]/g, firstName || fullName)
      .replace(/\[X\]/g, daysText);

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject,
      html: `
        <!DOCTYPE html>
        <html dir="ltr" lang="pt-BR">
          <head>
            <meta content="text/html; charset=UTF-8" http-equiv="Content-Type"/>
            <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
            <meta name="x-apple-disable-message-reformatting"/>
            <title>${subject} - Gonjiu</title>
          </head>
          <body style="background-color:rgb(255,255,255);font-family:ui-sans-serif, system-ui, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji';color:rgb(12,13,20)">
            <table align="center" width="100%" border="0" cellPadding="0" cellSpacing="0" role="presentation" style="padding-left:1.5rem;padding-right:1.5rem;padding-bottom:3rem;padding-top:1.25rem;max-width:37.5em">
              <tbody>
                <tr style="width:100%">
                  <td>
                    <!-- Logo -->
                    <div style="text-align:left;margin-bottom:2rem">
                      <h1 style="font-size:1.875rem;line-height:2.25rem;font-weight:500;margin:0;color:rgb(12,13,20)">Gonjiu</h1>
                    </div>
                    
                    <!-- Title -->
                    <h1 style="margin-top:0;font-size:1.875rem;line-height:2.25rem;font-weight:500;color:rgb(12,13,20)">
                      ${firstName ? `Olá, ${firstName}!` : 'Olá!'}
                    </h1>
                    
                    <!-- Content -->
                    <table align="center" width="100%" border="0" cellPadding="0" cellSpacing="0" role="presentation" style="margin-bottom:2rem">
                      <tbody>
                        <tr>
                          <td>
                            <div style="font-size:14px;line-height:24px;margin:16px 0;color:rgb(12,13,20);white-space:pre-wrap;">
                              ${processedMessage.replace(/\n/g, '<br>')}
                            </div>
                            
                            ${nextClassSection}
                            
                            <p style="font-size:14px;line-height:24px;margin:16px 0;color:rgb(107,114,128)">
                              Esperamos te ver em breve!
                            </p>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                    
                    <!-- Footer -->
                    <table align="center" width="100%" border="0" cellPadding="0" cellSpacing="0" role="presentation">
                      <tbody>
                        <tr>
                          <td>
                            <hr style="margin-bottom:1rem;border-color:rgb(221,221,221);width:100%;border:none;border-top:1px solid #eaeaea"/>
                            <p style="margin-bottom:0px;margin-top:0.25rem;font-size:0.75rem;line-height:1rem;margin:16px 0;color:rgb(107,114,128)">
                              Gonjiu - Gestão de Academias de Jiu-Jitsu
                            </p>
                            <div style="font-size:0.75rem;line-height:1rem;margin-top:8px">
                              <a href="${APP_URL}" style="color:rgb(137,4,255);text-decoration-line:none" target="_blank">Acessar App</a>
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>
              </tbody>
            </table>
          </body>
        </html>
      `,
      text: `
${firstName ? `Olá, ${firstName}!` : 'Olá!'}

${processedMessage}

${nextClassInfo ? `\nPróxima aula: ${nextClassInfo.name}\n${new Date(nextClassInfo.date).toLocaleDateString('pt-BR')} às ${nextClassInfo.time}\n` : ''}

Esperamos te ver em breve!

© ${new Date().getFullYear()} Gonjiu. Todos os direitos reservados.
      `.trim(),
    });

    if (error) {
      console.error('Resend error:', error);
      return { success: false, error: error.message };
    }

    console.log('Retention email sent successfully:', data?.id);
    return { success: true };
  } catch (error) {
    console.error('Error sending retention email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

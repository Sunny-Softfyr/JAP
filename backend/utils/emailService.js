import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Shared transporter instance with pooling to prevent "Too many login attempts" (454) errors
let sharedTransporter = null;

/**
 * Initialize or return the shared transporter
 */
const getTransporter = () => {
  if (sharedTransporter) return sharedTransporter;

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('⚠️ SMTP credentials missing in .env. Email service will be limited.');
    return null;
  }

  sharedTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 465,
    secure: process.env.SMTP_SECURE === 'true' || parseInt(process.env.SMTP_PORT) === 465,
    pool: true, // IMPORTANT: Use connection pooling to reuse sessions
    maxConnections: 3, // Limit total concurrent connections
    maxMessages: 100, // Max messages per connection before closing
    rateLimit: 5, // Limit messages per second
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  return sharedTransporter;
};

/**
 * Send Professional MOU Email
 * @param {Object} options - { to, candidateName, applicationNo, marks, mouStart, mouEnd }
 */
export const sendMOUEmail = async (options) => {
  try {
    const { to, candidateName, applicationNo, marks, mouStart, mouEnd } = options;
    const transporter = getTransporter();

    if (!transporter) {
      return { success: false, error: 'Email configuration missing' };
    }

    const logoPath = path.resolve(__dirname, '../../frontend/src/assets/JSSAogo.png');

    const htmlContent = `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 0; overflow: hidden;">
        <div style="background-color: #248000; padding: 20px; text-align: center;">
          <img src="cid:jssalogo" alt="JAP Logo" style="max-height: 70px;" />
          <h1 style="color: #ffffff; margin-top: 10px; font-size: 20px; letter-spacing: 1px;">जन आरोग्य परियोजना</h1>
          <p style="color: #ffffff; margin: 0; font-size: 14px; opacity: 0.9;">JAN AROGYA PARIYOJANA</p>
        </div>
        
        <div style="padding: 30px; color: #333333; line-height: 1.6;">
          <p style="font-size: 16px; font-weight: bold; margin-bottom: 5px;">Dear ${candidateName},</p>
          <p style="font-size: 16px; font-weight: bold; margin-top: 0;">प्रिय ${candidateName},</p>
          
          <p style="font-size: 18px; color: #248000; font-weight: bold; margin-bottom: 0;">Congratulations! / बधाई हो!</p>
          
          <p style="margin-top: 10px;">
            We are pleased to inform you that you have <strong>PASSED</strong> in JAN AROGYA AYOJNA (JAP).<br/>
            हमें आपको सूचित करते हुए खुशी हो रही है कि आपने जन आरोग्य परियोजना (JAP) में <strong>उत्तीर्ण (PASS)</strong> प्राप्त किया है।
          </p>
          
          <div style="background-color: #f9f9f9; border-top: 4px solid #248000; padding: 20px; margin: 25px 0; border-radius: 4px;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #666; font-size: 13px;">
                  Application No / आवेदन संख्या:
                </td>
                <td style="padding: 8px 0; font-weight: bold; text-align: right; color: #333;">
                  ${applicationNo}
                </td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666; font-size: 13px;">
                  Marks Obtained / प्राप्त अंक:
                </td>
                <td style="padding: 8px 0; font-weight: bold; text-align: right; color: #333;">
                  ${marks}
                </td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666; font-size: 13px;">
                  MOU Process Start Date / MOU प्रारंभ तिथि:
                </td>
                <td style="padding: 8px 0; font-weight: bold; text-align: right; color: #248000;">
                  ${mouStart}
                </td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666; font-size: 13px;">
                  MOU Process End Date / MOU अंतिम तिथि:
                </td>
                <td style="padding: 8px 0; font-weight: bold; text-align: right; color: #d32f2f;">
                  ${mouEnd}
                </td>
              </tr>
            </table>
          </div>
          
          <p style="font-size: 14px;">
            Please login to your panel/dashboard to complete the <strong>MOU process</strong> within the given time.<br/>
            MOU प्रक्रिया को निर्धारित समय के भीतर पूरा करने के लिए कृपया अपने पैनल/डैशबोर्ड पर लॉगिन करें।
          </p>
          
          <div style="text-align: center; margin: 35px 0;">
            <a href="https://janarogyapariyojana.com/" style="background-color: #248000; color: #ffffff; padding: 14px 30px; text-decoration: none; border-radius: 2px; font-weight: bold; display: inline-block; text-transform: uppercase; letter-spacing: 1px; font-size: 14px;">Dashboard Login / लॉगिन करें</a>
          </div>
          
          <p style="font-size: 12px; color: #888; font-style: italic; border-top: 1px solid #eee; pt-10px; margin-top: 30px;">
            *This is an automated message. Please do not reply to this email.<br/>
            यह एक स्वचालित संदेश है। कृपया इस ईमेल का उत्तर न दें।
          </p>
        </div>
        
        <div style="background-color: #333; padding: 20px; text-align: center; font-size: 11px; color: #bbb;">
          <p style="margin: 0;">&copy; ${new Date().getFullYear()} JAN AROGYA PARIYOJANA (JAP). All Rights Reserved.</p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: `"JAP Support" <${process.env.SMTP_USER}>`,
      to: to,
      subject: 'Congratulations! You have PASSED in JAN AROGYA PARIYOJANA',
      html: htmlContent,
      attachments: [{
        filename: 'jssa-logo.png',
        path: logoPath,
        cid: 'jssalogo' // same cid value as in the html img src
      }]
    };

    console.log(`📧 Sending MOU success email to ${to}...`);
    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent: ${info.messageId}`);
    return { success: true, messageId: info.messageId };

  } catch (error) {
    if (error.message.includes('454')) {
      console.error('❌ SMTP Error: Too many login attempts. Connection pooling is enabled, but server may need time to reset.');
    } else {
      console.error('❌ Email Service Error:', error.message);
    }
    return { success: false, error: error.message };
  }
};

/**
 * Send Exam Assignment Email
 * @param {Object} options - { to, candidateName, startDate, endDate }
 */
export const sendExamAssignmentEmail = async (options) => {
  try {
    const { to, candidateName, startDate, endDate } = options;
    const transporter = getTransporter();

    if (!transporter) {
      return { success: false, error: 'Email configuration missing' };
    }

    const logoPath = path.resolve(__dirname, '../../frontend/src/assets/JSSAogo.png');

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #eee;">
        <div style="background-color: #248000; padding: 20px; text-align: center; color: white;">
          <img src="cid:jssalogo" alt="Logo" style="max-height: 60px;" />
          <h2>JAN AROGYA PARIYOJANA</h2>
        </div>
        <div style="padding: 30px;">
          <p>Dear <strong>${candidateName}</strong>,</p>
          <p>Your exam for <strong>JAN AROGYA PARIYOJANA</strong> has been scheduled.</p>
          <div style="background: #f9f9f9; padding: 15px; margin: 20px 0; border-left: 5px solid #248000;">
            <p style="margin: 5px 0;"><strong>Start Date:</strong> ${startDate}</p>
            <p style="margin: 5px 0;"><strong>End Date:</strong> ${endDate}</p>
          </div>
          <p>Please login to your dashboard to appear in the exam and submit it within the given time.</p>
          <div style="text-align: center; margin-top: 30px;">
            <a href="https://janarogyapariyojana.com/" style="background: #248000; color: white; padding: 12px 25px; text-decoration: none; border-radius: 4px;">Login to Dashboard</a>
          </div>
        </div>
      </div>
    `;

    const mailOptions = {
      from: `"JAP Support" <${process.env.SMTP_USER}>`,
      to: to,
      subject: 'Exam Scheduled: JAN AROGYA PARIYOJANA',
      html: htmlContent,
      attachments: [{
        filename: 'logo.png',
        path: logoPath,
        cid: 'jssalogo'
      }]
    };

    const info = await transporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    if (error.message.includes('454')) {
      console.error('❌ SMTP Error: Too many login attempts.');
    } else {
      console.error('❌ Email Notification Error:', error.message);
    }
    return { success: false, error: error.message };
  }
};

/**
 * Send Meeting Invitation Email
 * @param {Object} options - { to, participantName, title, type, scheduledFor, senderName }
 */
export const sendMeetingInvitationEmail = async (options) => {
  try {
    const { to, participantName, title, type, scheduledFor, senderName } = options;
    const transporter = getTransporter();

    if (!transporter) {
      return { success: false, error: 'Email configuration missing' };
    }

    const logoPath = path.resolve(__dirname, '../../frontend/src/assets/JSSAogo.png');

    const formattedDate = scheduledFor ? new Date(scheduledFor).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }) : 'Instant / अभी';

    const htmlContent = `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 0; overflow: hidden;">
        <div style="background-color: #248000; padding: 20px; text-align: center;">
          <img src="cid:jssalogo" alt="JAP Logo" style="max-height: 70px;" />
          <h1 style="color: #ffffff; margin-top: 10px; font-size: 20px; letter-spacing: 1px;">जन आरोग्य परियोजना</h1>
          <p style="color: #ffffff; margin: 0; font-size: 14px; opacity: 0.9;">JAN AROGYA PARIYOJANA</p>
        </div>
        
        <div style="padding: 30px; color: #333333; line-height: 1.6;">
          <p style="font-size: 16px; font-weight: bold; margin-bottom: 5px;">Dear ${participantName},</p>
          <p style="font-size: 16px; font-weight: bold; margin-top: 0;">प्रिय ${participantName},</p>
          
          <p style="font-size: 18px; color: #248000; font-weight: bold; margin-bottom: 20px;">Meeting Invitation / मीटिंग आमंत्रण</p>
          
          <p>
            You have been invited to a meeting by <strong>${senderName}</strong>.<br/>
            आपको <strong>${senderName}</strong> द्वारा एक मीटिंग में आमंत्रित किया गया है।
          </p>
          
          <div style="background-color: #f9f9f9; border-top: 4px solid #248000; padding: 20px; margin: 25px 0; border-radius: 4px;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #666; font-size: 13px;">Meeting Title / मीटिंग का नाम:</td>
                <td style="padding: 8px 0; font-weight: bold; text-align: right; color: #333;">${title}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666; font-size: 13px;">Meeting Type / मीटिंग का प्रकार:</td>
                <td style="padding: 8px 0; font-weight: bold; text-align: right; color: #333; text-transform: capitalize;">${type} Meet</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666; font-size: 13px;">Scheduled For / निर्धारित समय:</td>
                <td style="padding: 8px 0; font-weight: bold; text-align: right; color: #248000;">${formattedDate}</td>
              </tr>
            </table>
          </div>
          
          <p style="font-size: 14px; text-align: center; background: #fff8e1; padding: 10px; border: 1px dashed #ffc107; margin: 20px 0;">
            Please login to your dashboard to join the meeting.<br/>
            मीटिंग में शामिल होने के लिए कृपया अपने डैशबोर्ड पर लॉगिन करें।
          </p>
          
          <div style="text-align: center; margin: 35px 0;">
            <a href="https://janarogyapariyojana.com/" style="background-color: #248000; color: #ffffff; padding: 14px 30px; text-decoration: none; border-radius: 2px; font-weight: bold; display: inline-block; text-transform: uppercase; letter-spacing: 1px; font-size: 14px;">Login to Dashboard / लॉगिन करें</a>
          </div>
          
          <p style="font-size: 12px; color: #888; font-style: italic; border-top: 1px solid #eee; pt-10px; margin-top: 30px;">
            *This is an automated message. Please do not reply to this email.<br/>
            यह एक स्वचालित संदेश है। कृपया इस ईमेल का उत्तर न दें।
          </p>
        </div>
        
        <div style="background-color: #333; padding: 20px; text-align: center; font-size: 11px; color: #bbb;">
          <p style="margin: 0;">&copy; ${new Date().getFullYear()} JAN AROGYA PARIYOJANA (JAP). All Rights Reserved.</p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: `"JAP Support" <${process.env.SMTP_USER}>`,
      to: to,
      subject: `Meeting Invitation: ${title}`,
      html: htmlContent,
      attachments: [{
        filename: 'jssa-logo.png',
        path: logoPath,
        cid: 'jssalogo'
      }]
    };

    console.log(`📧 Sending meeting invitation email to ${to}...`);
    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent: ${info.messageId}`);
    return { success: true, messageId: info.messageId };

  } catch (error) {
    console.error('❌ Meeting Email Error:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Send Meeting Reminder Email
 * @param {Object} options - { to, participantName, title, type, scheduledFor, senderName }
 */
export const sendMeetingReminderEmail = async (options) => {
  try {
    const { to, participantName, title, type, scheduledFor, senderName } = options;
    const transporter = getTransporter();

    if (!transporter) {
      return { success: false, error: 'Email configuration missing' };
    }

    const logoPath = path.resolve(__dirname, '../../frontend/src/assets/JSSAogo.png');

    const formattedDate = scheduledFor ? new Date(scheduledFor).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }) : 'Instant / अभी';

    const htmlContent = `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 0; overflow: hidden;">
        <div style="background-color: #248000; padding: 20px; text-align: center;">
          <img src="cid:jssalogo" alt="JAP Logo" style="max-height: 70px;" />
          <h1 style="color: #ffffff; margin-top: 10px; font-size: 20px; letter-spacing: 1px;">जन आरोग्य परियोजना</h1>
          <p style="color: #ffffff; margin: 0; font-size: 14px; opacity: 0.9;">JAN AROGYA PARIYOJANA</p>
        </div>
        
        <div style="padding: 30px; color: #333333; line-height: 1.6;">
          <p style="font-size: 16px; font-weight: bold; margin-bottom: 5px;">Dear ${participantName},</p>
          <p style="font-size: 16px; font-weight: bold; margin-top: 0;">प्रिय ${participantName},</p>
          
          <p style="font-size: 18px; color: #d32f2f; font-weight: bold; margin-bottom: 20px;">Meeting Reminder / मीटिंग रिमाइंडर</p>
          
          <p>
            You are missing an ongoing meeting. <strong>${senderName}</strong> is waiting for you.<br/>
            आप एक चल रही मीटिंग में शामिल नहीं हुए हैं। <strong>${senderName}</strong> आपका इंतज़ार कर रहे हैं।
          </p>
          
          <div style="background-color: #fff9f9; border-top: 4px solid #d32f2f; padding: 20px; margin: 25px 0; border-radius: 4px;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #666; font-size: 13px;">Meeting Title / मीटिंग का नाम:</td>
                <td style="padding: 8px 0; font-weight: bold; text-align: right; color: #333;">${title}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666; font-size: 13px;">Scheduled For / निर्धारित समय:</td>
                <td style="padding: 8px 0; font-weight: bold; text-align: right; color: #d32f2f;">${formattedDate}</td>
              </tr>
            </table>
          </div>
          
          <p style="font-size: 14px; text-align: center; background: #fff8e1; padding: 10px; border: 1px dashed #ffc107; margin: 20px 0;">
            Please join the meeting immediately via your dashboard.<br/>
            कृपया अपने डैशबोर्ड के माध्यम से तुरंत मीटिंग में शामिल हों।
          </p>
          
          <div style="text-align: center; margin: 35px 0;">
            <a href="https://janarogyapariyojana.com/" style="background-color: #248000; color: #ffffff; padding: 14px 30px; text-decoration: none; border-radius: 2px; font-weight: bold; display: inline-block; text-transform: uppercase; letter-spacing: 1px; font-size: 14px;">Join Meeting Now / अभी शामिल हों</a>
          </div>
          
          <p style="font-size: 12px; color: #888; font-style: italic; border-top: 1px solid #eee; pt-10px; margin-top: 30px;">
            *This is an automated message. Please do not reply to this email.<br/>
            यह एक स्वचालित संदेश है। कृपया इस ईमेल का उत्तर न दें।
          </p>
        </div>
        
        <div style="background-color: #333; padding: 20px; text-align: center; font-size: 11px; color: #bbb;">
          <p style="margin: 0;">&copy; ${new Date().getFullYear()} JAN AROGYA PARIYOJANA (JAP). All Rights Reserved.</p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: `"JAP Support" <${process.env.SMTP_USER}>`,
      to: to,
      subject: `Urgent Reminder: Meeting Started - ${title}`,
      html: htmlContent,
      attachments: [{
        filename: 'jssa-logo.png',
        path: logoPath,
        cid: 'jssalogo'
      }]
    };

    console.log(`📧 Sending meeting reminder email to ${to}...`);
    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Reminder Email sent: ${info.messageId}`);
    return { success: true, messageId: info.messageId };

  } catch (error) {
    console.error('❌ Meeting Reminder Email Error:', error.message);
    return { success: false, error: error.message };
  }
};

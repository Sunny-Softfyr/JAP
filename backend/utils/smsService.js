import axios from 'axios';

/**
 * Normalize a 10-digit Indian mobile number for Nimbus SMS API.
 */
function normalizeMobileForSms(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

/**
 * Parse Nimbus IT pushsms API response accurately.
 * Does NOT assume HTTP 200 means SMS was delivered.
 */
export function parseNimbusResponse(responseData) {
  if (responseData === null || responseData === undefined) {
    return { success: false, error: 'Empty response from Nimbus SMS gateway' };
  }

  if (typeof responseData === 'string') {
    const trimmed = responseData.trim();
    const lower = trimmed.toLowerCase();

    if (
      !trimmed ||
      lower.includes('error') ||
      lower.includes('invalid') ||
      lower.includes('fail') ||
      lower.includes('insufficient') ||
      lower.includes('rejected') ||
      lower.includes('unauthorized') ||
      lower.includes('denied')
    ) {
      return { success: false, error: trimmed || 'Nimbus SMS gateway error' };
    }

    if (
      lower.includes('ok') ||
      lower.includes('sent') ||
      lower.includes('success') ||
      /^\d{4,}$/.test(trimmed)
    ) {
      return { success: true, data: trimmed };
    }

    return { success: false, error: trimmed };
  }

  if (typeof responseData === 'object') {
    const statusVal = String(
      responseData.STATUS ?? responseData.status ?? responseData.Status ?? ''
    ).toUpperCase();
    const codeVal = String(
      responseData.RESPONSE?.CODE ??
      responseData.ResponseCode ??
      responseData.code ??
      responseData.ErrorCode ??
      ''
    ).toUpperCase();
    const errMsg =
      responseData.ErrorMessage ||
      responseData.error ||
      responseData.ERROR ||
      responseData.RESPONSE?.INFO ||
      '';

    if (
      statusVal === 'ERROR' ||
      statusVal === 'FAILED' ||
      statusVal === 'FAIL' ||
      (responseData.ErrorCode && String(responseData.ErrorCode) !== '000')
    ) {
      return { success: false, error: errMsg || JSON.stringify(responseData) };
    }

    if (
      statusVal === 'SUCCESS' ||
      statusVal === 'OK' ||
      codeVal === '200' ||
      codeVal === '100' ||
      codeVal === '000'
    ) {
      return { success: true, data: responseData };
    }

    return { success: false, error: errMsg || 'Unrecognized Nimbus response format' };
  }

  return { success: false, error: 'Unsupported Nimbus response type' };
}

function getApprovedTemplateIds() {
  return [
    process.env.NIMBUS_TEMPLATE_ID,
    process.env.NIMBUS_APPLICATION_SUCCESS_TEMPLATE_ID,
  ]
    .map((id) => String(id || '').trim())
    .filter(Boolean);
}

function extractProviderMessageId(responseData) {
  if (!responseData) return null;
  if (typeof responseData === 'string') {
    const m = responseData.match(/(?:SENT\|?|ID[:=]\s*|^\s*)([A-Za-z0-9_-]{4,})/i);
    return m ? m[1] : null;
  }
  if (typeof responseData === 'object') {
    return (
      responseData.MessageID ||
      responseData.messageId ||
      responseData.msgid ||
      responseData.requestId ||
      responseData.RESPONSE?.MESSAGEID ||
      responseData.RESPONSE?.INFO ||
      null
    );
  }
  return null;
}

function sanitizeNimbusResponse(responseData) {
  if (responseData === null || responseData === undefined) return null;
  if (typeof responseData === 'string') {
    return responseData.slice(0, 300);
  }
  if (typeof responseData === 'object') {
    const clone = {};
    for (const [k, v] of Object.entries(responseData)) {
      const lower = k.toLowerCase();
      if (lower.includes('auth') || lower.includes('key') || lower.includes('pass') || lower.includes('user')) {
        clone[k] = '[REDACTED]';
      } else {
        clone[k] = v;
      }
    }
    return clone;
  }
  return String(responseData);
}

/**
 * Send SMS using Nimbus IT API (only approved templates are permitted).
 * @param {string} phone - 10 digit mobile number
 * @param {string} message - SMS message content
 * @param {string} templateId - Approved DLT Template ID
 * @param {object} [diagMeta] - Optional non-PII diagnostic metadata
 */
export const sendSMS = async (phone, message, templateId, diagMeta = null) => {
  try {
    const cleanTemplateId = String(templateId || '').trim();
    const approvedIds = getApprovedTemplateIds();

    if (!cleanTemplateId || !approvedIds.includes(cleanTemplateId)) {
      console.warn(
        `[SMS] Blocked unapproved or unconfigured templateId (${cleanTemplateId || 'N/A'}) for current Nimbus account`
      );
      return {
        success: false,
        disabled: true,
        error: 'SMS template not configured for current Nimbus account',
      };
    }

    const normalizedPhone = normalizeMobileForSms(phone);
    if (!/^\d{10}$/.test(normalizedPhone)) {
      return { success: false, error: 'Invalid 10-digit mobile number' };
    }

    const {
      NIMBUS_USER_ID,
      NIMBUS_AUTH_KEY,
      NIMBUS_SENDER_ID,
      NIMBUS_ENTITY_ID,
    } = process.env;

    if (!NIMBUS_USER_ID || !NIMBUS_AUTH_KEY || !NIMBUS_SENDER_ID || !NIMBUS_ENTITY_ID) {
      console.error('[SMS] Nimbus SMS configuration missing in environment');
      return { success: false, error: 'SMS service configuration missing' };
    }

    const url = 'https://nimbusit.net/api/pushsms';

    const params = {
      user: NIMBUS_USER_ID,
      authkey: NIMBUS_AUTH_KEY,
      mobile: normalizedPhone,
      text: message,
      sender: NIMBUS_SENDER_ID,
      entityid: NIMBUS_ENTITY_ID,
      templateid: cleanTemplateId,
      rpt: 1,
    };

    const maskedPhone = `XXXXXX${normalizedPhone.slice(-4)}`;
    console.log(`[SMS] Dispatching to ${maskedPhone} (templateId: ${cleanTemplateId})`);

    const response = await axios.get(url, { params, timeout: 15000 });
    const parsed = parseNimbusResponse(response.data);
    const providerMessageId = extractProviderMessageId(response.data);
    const sanitizedBody = sanitizeNimbusResponse(response.data);

    if (diagMeta || !parsed.success) {
      console.log(
        '[SMS] Nimbus Diagnostic:',
        JSON.stringify({
          httpStatus: response.status,
          templateId: cleanTemplateId,
          acceptedByGateway: parsed.success,
          providerMessageId,
          response: sanitizedBody,
          ...(diagMeta ? { meta: diagMeta } : {}),
        })
      );
    }

    if (parsed.success) {
      return {
        success: true,
        acceptedByGateway: true,
        providerMessageId,
        data: parsed.data,
      };
    }

    console.error('[SMS] Nimbus API rejected SMS:', parsed.error);
    return {
      success: false,
      acceptedByGateway: false,
      providerMessageId,
      error: parsed.error,
    };
  } catch (error) {
    // Never log error.config or request URLs which may contain authkey
    console.error('[SMS] Service request error:', error.message);
    return { success: false, acceptedByGateway: false, error: error.message };
  }
};

/**
 * Send OTP using Nimbus IT
 * Approved DLT Template:
 * "Your OTP for login to Jan Arogya Pariyojana is {#var#}. It is valid for 10 minutes."
 * @param {string} phone - 10 digit mobile number
 * @param {string} otp - The OTP code
 */
export const sendOTP = async (phone, otp) => {
  const templateId = process.env.NIMBUS_TEMPLATE_ID;
  if (!templateId) {
    console.warn('[OTP] NIMBUS_TEMPLATE_ID is not configured');
    return { success: false, error: 'OTP SMS template not configured' };
  }

  console.log(`[OTP] Preparing to send OTP to ${phone}`);
  const message = `Your OTP for login to Jan Arogya Pariyojana is ${otp}. It is valid for 10 minutes. Please do not share this OTP with anyone. - Jan Arogya Pariyojana`;
  const result = await sendSMS(phone, message, templateId);
  console.log(`[OTP] Send result for ${phone}:`, result.success ? 'SUCCESS' : 'FAILED');
  return result;
};

/**
 * Send Application Success SMS
 * @param {string} phone - 10 digit mobile number
 * @param {string} applicantName - Applicant full name
 * @param {string} applicationNo - Application number
 */
export const sendApplicationSuccessSMS = async (phone, applicantName, applicationNo) => {
  const templateId = process.env.NIMBUS_APPLICATION_SUCCESS_TEMPLATE_ID;
  if (!templateId) {
    console.warn('[SMS] NIMBUS_APPLICATION_SUCCESS_TEMPLATE_ID is not configured');
    return { success: false, error: 'Application SMS template not configured' };
  }

  const rawName = String(applicantName || '').replace(/\s+/g, ' ').trim();
  const safeName = (rawName || 'Applicant').slice(0, 30);
  const safeAppNo = String(applicationNo || '').replace(/\s+/g, ' ').trim().slice(0, 30);

  const diagMeta = {
    hasApplicantName: Boolean(rawName),
    applicantNameLength: safeName.length,
    hasApplicationNumber: Boolean(safeAppNo),
    applicationNumberLength: safeAppNo.length,
  };

  console.log('[SMS] Preparing Application Submitted SMS');
  const message = `Dear ${safeName}, Your application has been successfully submitted to Jan Arogya Pariyojana. Application No.: ${safeAppNo} Thank you for your contribution. The application fee paid by you has been received as a donation towards the charitable objectives of our Section 8 organization. You are now a valued donor and supporter of our initiative. Regards, Jan Arogya Pariyojana`;
  const result = await sendSMS(phone, message, templateId, diagMeta);
  console.log('[SMS] Application Submitted SMS gateway result:', result.success ? 'ACCEPTED_BY_GATEWAY' : 'REJECTED');
  return result;
};

/**
 * Exam Assignment SMS - disabled for current Nimbus account (no approved template).
 */
export const sendExamAssignmentSMS = async (phone) => {
  console.warn(
    `[SMS] Exam Assignment SMS skipped for ${phone}: template is not configured for the current Nimbus account.`
  );
  return {
    success: false,
    disabled: true,
    error: 'Exam Assignment SMS template not configured for current Nimbus account',
  };
};

/**
 * Exam Pass SMS - disabled for current Nimbus account (no approved template).
 */
export const sendExamPassSMS = async (phone) => {
  console.warn(
    `[SMS] Exam Pass SMS skipped for ${phone}: template is not configured for the current Nimbus account.`
  );
  return {
    success: false,
    disabled: true,
    error: 'Exam Pass SMS template not configured for current Nimbus account',
  };
};

/**
 * Meeting Invitation SMS - disabled for current Nimbus account (no approved template).
 */
export const sendMeetingSMS = async (phone) => {
  console.warn(
    `[SMS] Meeting SMS skipped for ${phone}: template is not configured for the current Nimbus account.`
  );
  return {
    success: false,
    disabled: true,
    error: 'Meeting SMS template not configured for current Nimbus account',
  };
};

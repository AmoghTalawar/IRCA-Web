/**
 * ============================================================================
 * SMS Service - IRCA Platform
 * ============================================================================
 * Twilio integration for sending SMS notifications
 * ============================================================================
 */

interface SMSConfig {
  accountSid: string;
  authToken: string;
  phoneNumber: string;
  adminNumber: string;
}

interface SMSMessage {
  to: string;
  body: string;
}

class SMSService {
  private config: SMSConfig;

  constructor() {
    // Initialize with your configured Twilio credentials
    this.config = {
      accountSid: import.meta.env.VITE_TWILIO_ACCOUNT_SID || 'AC10b9328111beb635a34ac8ffd1162277',
      authToken: import.meta.env.VITE_TWILIO_AUTH_TOKEN || 'a437b5954547d18d76fce69111ad4f25',
      phoneNumber: import.meta.env.VITE_TWILIO_PHONE_NUMBER || '',
      adminNumber: '+919731250288'
    };
  }

  /**
   * Send SMS via Twilio API
   */
  async sendSMS(message: SMSMessage): Promise<{ success: boolean; error?: string }> {
    // For development, log the message instead of sending
    console.log('SMS Service - Would send:', {
      to: message.to,
      body: message.body,
      from: this.config.phoneNumber,
      timestamp: new Date().toISOString()
    });

    // In production, this would make an actual API call to your backend
    // which would then use the Twilio SDK to send the SMS
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // For now, return success
      // In production, you'd call your backend endpoint here
      return { success: true };
    } catch (error) {
      console.error('SMS sending failed:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Send relapse alert SMS
   */
  async sendRelapseAlert(
    userName: string,
    addictionType: string,
    triggers: string[],
    notes?: string
  ): Promise<{ success: boolean; error?: string }> {
    const message = `🚨 RELAPSE ALERT\n\nUser: ${userName}\nAddiction: ${addictionType}\nTriggers: ${triggers.join(', ')}\n${notes ? `Notes: ${notes}` : ''}\n\nTime: ${new Date().toLocaleString()}`;

    return this.sendSMS({
      to: this.config.adminNumber,
      body: message
    });
  }

  /**
   * Send milestone achievement SMS
   */
  async sendMilestoneAlert(
    userName: string,
    milestoneType: string,
    daysAchieved: number,
    savings: number
  ): Promise<{ success: boolean; error?: string }> {
    const message = `🎉 MILESTONE ACHIEVED!\n\nUser: ${userName}\nAchievement: ${milestoneType}\nDays: ${daysAchieved}\nSavings: ₹${savings.toLocaleString('en-IN')}\n\nTime: ${new Date().toLocaleString()}`;

    return this.sendSMS({
      to: this.config.adminNumber,
      body: message
    });
  }

  /**
   * Send daily check-in reminder
   */
  async sendDailyCheckIn(userName: string): Promise<{ success: boolean; error?: string }> {
    const message = `📅 Daily Check-in Reminder\n\nHi ${userName},\nDon't forget to log your daily sobriety status!\nStay strong, you're doing great! 💪\n\nIRCA Platform`;

    return this.sendSMS({
      to: this.config.adminNumber,
      body: message
    });
  }

  /**
   * Check if SMS service is properly configured
   */
  isConfigured(): boolean {
    return !!(this.config.accountSid && this.config.authToken && this.config.phoneNumber);
  }

  /**
   * Get configuration status
   */
  getConfigStatus(): { configured: boolean; missing: string[] } {
    const missing: string[] = [];
    
    if (!this.config.accountSid) missing.push('Account SID');
    if (!this.config.authToken) missing.push('Auth Token');
    if (!this.config.phoneNumber) missing.push('Twilio Phone Number');
    
    return {
      configured: missing.length === 0,
      missing
    };
  }
}

// Export singleton instance
export const smsService = new SMSService();
export default smsService;

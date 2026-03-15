/**
 * Automated Notification System
 * Handles SMS, Email, and Push notifications for high-risk appointments
 * 
 * Setup Required:
 * - Twilio account for SMS (https://www.twilio.com)
 * - SendGrid account for Email (https://sendgrid.com)
 * - Firebase for Push notifications (https://firebase.google.com)
 * 
 * Environment Variables:
 * - TWILIO_ACCOUNT_SID
 * - TWILIO_AUTH_TOKEN
 * - TWILIO_PHONE_NUMBER
 * - SENDGRID_API_KEY
 * - FIREBASE_CONFIG
 */

class NotificationManager {
    constructor(config = {}) {
        this.config = {
            twilio: config.twilio || {},
            sendGrid: config.sendGrid || {},
            firebase: config.firebase || {},
            retryAttempts: config.retryAttempts || 3,
            retryDelay: config.retryDelay || 5000
        };
        
        this.notificationLog = [];
        this.initializeServices();
    }

    /**
     * Initialize external notification services
     */
    initializeServices() {
        // In production, initialize Twilio, SendGrid, Firebase
        // For now, simulating with mock services
        console.log('Notification services initialized');
    }

    /**
     * Send notification based on risk level
     * @param {Object} bookingData - Booking information
     * @param {number} riskScore - Risk score (0-1)
     * @param {Object} patient - Patient information
     */
    async handleNotification(bookingData, riskScore, patient) {
        const riskLevel = this.getRiskLevel(riskScore);
        const notifications = [];

        // All bookings get email confirmation
        notifications.push(
            this.sendEmailConfirmation(bookingData, patient, riskScore)
        );

        // Risk-based escalation
        if (riskScore >= 0.60) {
            // CRITICAL: Call within 2 hours
            notifications.push(
                this.schedulePatientCall(bookingData, patient)
            );
            // Also send SMS
            notifications.push(
                this.sendSMS(
                    patient.phone,
                    `⚠️ Appointment Reminder: ${bookingData.date} at ${bookingData.time}. Please confirm by replying YES or call ${this.config.twilio.phoneNumber}`
                )
            );
        } else if (riskScore >= 0.35) {
            // HIGH: SMS at 48h and 24h
            notifications.push(
                this.scheduleReminderSMS(patient, bookingData, [48, 24])
            );
        } else {
            // LOW/MEDIUM: Email reminder at 24h
            notifications.push(
                this.scheduleReminderEmail(patient, bookingData, 24)
            );
        }

        // Execute all notifications in parallel
        const results = await Promise.allSettled(notifications);
        this.logNotificationResults(bookingData, results);

        return {
            success: results.every(r => r.status === 'fulfilled'),
            results: results
        };
    }

    /**
     * Send immediate email confirmation
     */
    async sendEmailConfirmation(bookingData, patient, riskScore) {
        const riskLevel = this.getRiskLevel(riskScore);
        const emailBody = this.generateEmailBody(bookingData, patient, riskScore, riskLevel);

        return this.sendEmail({
            to: patient.email,
            subject: `Your Appointment Confirmation - ${bookingData.date}`,
            html: emailBody,
            tags: ['confirmation', riskLevel]
        });
    }

    /**
     * Send SMS notification
     */
    async sendSMS(phoneNumber, message, options = {}) {
        return this.retryOperation(async () => {
            // In production: use Twilio
            console.log(`[SMS] Sending to ${phoneNumber}: ${message}`);

            // Simulated API call
            return {
                success: true,
                messageId: `sms_${Date.now()}`,
                timestamp: new Date()
            };
        });
    }

    /**
     * Send email notification
     */
    async sendEmail(emailData) {
        return this.retryOperation(async () => {
            // In production: use SendGrid
            console.log(`[EMAIL] Sending to ${emailData.to}`);

            // Simulated API call
            return {
                success: true,
                messageId: `email_${Date.now()}`,
                timestamp: new Date()
            };
        });
    }

    /**
     * Schedule SMS reminders at specific hours before appointment
     */
    async scheduleReminderSMS(patient, bookingData, hoursBeforeArray) {
        const appointmentTime = new Date(`${bookingData.date}T${bookingData.time}`);
        
        const reminders = hoursBeforeArray.map(hours => {
            const reminderTime = new Date(appointmentTime.getTime() - hours * 60 * 60 * 1000);
            
            return {
                patientId: patient.id,
                phoneNumber: patient.phone,
                message: `Reminder: Your appointment with Dr. ${bookingData.doctor} is in ${hours} hours at ${bookingData.time}. Reply CONFIRM or call ${this.config.twilio.phoneNumber}`,
                scheduledFor: reminderTime,
                type: 'sms',
                status: 'scheduled'
            };
        });

        // Store reminders in database/scheduler
        return this.storeReminders(reminders);
    }

    /**
     * Schedule email reminders
     */
    async scheduleReminderEmail(patient, bookingData, hoursBeforeArray = [24]) {
        const appointmentTime = new Date(`${bookingData.date}T${bookingData.time}`);
        
        const reminders = hoursBeforeArray.map(hours => {
            const reminderTime = new Date(appointmentTime.getTime() - hours * 60 * 60 * 1000);
            
            return {
                patientId: patient.id,
                email: patient.email,
                subject: `Appointment Reminder: ${bookingData.date} at ${bookingData.time}`,
                scheduledFor: reminderTime,
                type: 'email',
                status: 'scheduled'
            };
        });

        return this.storeReminders(reminders);
    }

    /**
     * Schedule doctor call for critical risk appointments
     */
    async schedulePatientCall(bookingData, patient) {
        const callData = {
            patientId: patient.id,
            patientName: patient.name,
            patientPhone: patient.phone,
            appointmentDate: bookingData.date,
            appointmentTime: bookingData.time,
            doctor: bookingData.doctor,
            reason: 'High no-show risk - confirmation call',
            scheduledWithin: 2, // Within 2 hours
            status: 'pending',
            priority: 'high',
            createdAt: new Date()
        };

        // Send alert to staff/call center
        await this.sendStaffAlert({
            type: 'call-required',
            patient: patient,
            data: callData
        });

        return {
            success: true,
            message: 'Staff has been alerted to call patient',
            data: callData
        };
    }

    /**
     * Send alert to staff/call center via Slack/Teams
     */
    async sendStaffAlert(alert) {
        // Send to staff via Slack, Teams, or internal dashboard
        console.log('[STAFF ALERT]', alert);
        
        return {
            success: true,
            alertId: `alert_${Date.now()}`
        };
    }

    /**
     * Generate HTML email body
     */
    generateEmailBody(bookingData, patient, riskScore, riskLevel) {
        const riskColor = {
            'LOW': '#28a745',
            'MEDIUM': '#ffc107',
            'HIGH': '#fd7e14',
            'CRITICAL': '#dc3545'
        }[riskLevel];

        return `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #007bff; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .details { background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 15px 0; }
        .risk-badge { 
            display: inline-block;
            background-color: ${riskColor};
            color: white;
            padding: 8px 12px;
            border-radius: 3px;
            font-weight: bold;
        }
        .button { 
            background-color: #007bff;
            color: white;
            padding: 10px 20px;
            text-decoration: none;
            border-radius: 3px;
            display: inline-block;
            margin-top: 15px;
        }
        .footer { background-color: #f5f5f5; padding: 15px; text-align: center; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Appointment Confirmation</h1>
        </div>
        
        <div class="content">
            <p>Dear ${patient.name},</p>
            
            <p>Your appointment has been successfully booked.</p>
            
            <div class="details">
                <h3>Appointment Details</h3>
                <p><strong>Date:</strong> ${bookingData.date}</p>
                <p><strong>Time:</strong> ${bookingData.time}</p>
                <p><strong>Doctor:</strong> Dr. ${bookingData.doctor}</p>
                <p><strong>Specialty:</strong> ${bookingData.specialty}</p>
                <p><strong>Location:</strong> ${bookingData.hospital || 'Main Hospital'}</p>
            </div>
            
            <div class="details">
                <h3>AI Risk Assessment</h3>
                <p>Risk Level: <span class="risk-badge">${riskLevel}</span></p>
                <p>Risk Score: ${(riskScore * 100).toFixed(1)}%</p>
                ${riskScore > 0.35 ? '<p><strong>Note:</strong> This appointment has a higher-than-usual no-show risk. We will call to confirm.</p>' : ''}
            </div>
            
            <h3>Important Reminders</h3>
            <ul>
                <li>Please arrive 10-15 minutes early</li>
                <li>Bring a valid ID and insurance card</li>
                <li>If you cannot attend, please cancel 24 hours in advance</li>
                <li>You will receive a reminder 24 hours before your appointment</li>
            </ul>
            
            <p>
                <a href="https://yourappointmentapp.com/confirm/${bookingData.bookingId}" class="button">
                    Confirm Appointment
                </a>
            </p>
            
            <p>Confirmation Code: <strong>${bookingData.confirmationCode}</strong></p>
        </div>
        
        <div class="footer">
            <p>Questions? Contact us at support@hospital.com or call 1-800-HOSPITAL</p>
            <p>&copy; 2026 AI Appointment System. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
        `;
    }

    /**
     * Get risk level label
     */
    getRiskLevel(riskScore) {
        if (riskScore < 0.20) return 'LOW';
        if (riskScore < 0.35) return 'MEDIUM';
        if (riskScore < 0.60) return 'HIGH';
        return 'CRITICAL';
    }

    /**
     * Store reminders in database
     */
    async storeReminders(reminders) {
        // In production: save to database
        console.log('[STORED REMINDERS]', reminders.length, 'reminders scheduled');
        
        return {
            success: true,
            count: reminders.length,
            reminders: reminders
        };
    }

    /**
     * Retry operation with exponential backoff
     */
    async retryOperation(operation) {
        let lastError;
        
        for (let attempt = 0; attempt < this.config.retryAttempts; attempt++) {
            try {
                return await operation();
            } catch (error) {
                lastError = error;
                if (attempt < this.config.retryAttempts - 1) {
                    await new Promise(resolve => 
                        setTimeout(resolve, this.config.retryDelay * Math.pow(2, attempt))
                    );
                }
            }
        }
        
        throw lastError;
    }

    /**
     * Log notification results
     */
    logNotificationResults(bookingData, results) {
        const log = {
            bookingId: bookingData.bookingId,
            timestamp: new Date(),
            results: results.map((r, i) => ({
                index: i,
                status: r.status,
                reason: r.reason || 'Success'
            }))
        };

        this.notificationLog.push(log);

        // Store in localStorage or send to analytics
        const logs = JSON.parse(localStorage.getItem('notificationLogs') || '[]');
        logs.push(log);
        if (logs.length > 1000) logs.shift();
        localStorage.setItem('notificationLogs', JSON.stringify(logs));
    }

    /**
     * Get notification statistics
     */
    getStats() {
        const total = this.notificationLog.length;
        const successful = this.notificationLog.filter(log => 
            log.results.every(r => r.status === 'fulfilled')
        ).length;

        return {
            totalBookings: total,
            successfulNotifications: successful,
            failureRate: ((total - successful) / total * 100).toFixed(2) + '%',
            recentLogs: this.notificationLog.slice(-10)
        };
    }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { NotificationManager };
}

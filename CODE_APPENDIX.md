# APPENDIX A: CORE IMPLEMENTATION CODE

## A.1 AI Configuration & Predictor Model

```javascript
// AI Configuration
const AI_CONFIG = {
    riskThresholds: {
        low: { min: 0, max: 0.2, label: 'Low Risk', color: '#10b981' },
        medium: { min: 0.2, max: 0.35, label: 'Medium Risk', color: '#f59e0b' },
        high: { min: 0.35, max: 0.6, label: 'High Risk', color: '#ef4444' },
        critical: { min: 0.6, max: 1, label: 'Critical Risk', color: '#dc2626' }
    },
    model: {
        inputShape: 6,
        layers: [
            { units: 16, activation: 'relu', dropout: 0.2 },
            { units: 8, activation: 'relu', dropout: 0 },
            { units: 1, activation: 'sigmoid' }
        ],
        learningRate: 0.05,
        optimizer: 'adam',
        loss: 'binaryCrossentropy'
    },
    features: {
        dayOfWeek: { weight: 0.15 },
        timeOfDay: { weight: 0.20 },
        specialty: { weight: 0.12 },
        doctorPopularity: { weight: 0.18 },
        patientHistory: { weight: 0.25 },
        seasonality: { weight: 0.10 }
    }
};

// AI Appointment Predictor
class AIAppointmentPredictor {
    constructor() {
        this.model = null;
        this.noShowThreshold = 0.35;
        this.init();
    }

    async createModel() {
        if (typeof tf === 'undefined') return;
        this.model = tf.sequential({
            layers: [
                tf.layers.dense({ inputShape: [6], units: 16, activation: 'relu' }),
                tf.layers.dropout({ rate: 0.2 }),
                tf.layers.dense({ units: 8, activation: 'relu' }),
                tf.layers.dense({ units: 1, activation: 'sigmoid' })
            ]
        });
        this.model.compile({
            optimizer: tf.train.adam(0.05),
            loss: 'binaryCrossentropy',
            metrics: ['accuracy']
        });
    }

    async init() {
        await this.createModel();
    }

    async predictNoShowRisk(bookingData) {
        const features = this.extractFeatures(bookingData);
        let riskScore = this.model 
            ? (await this.model.predict(tf.tensor2d([features])).data())[0]
            : this.calculateRiskStatistical(bookingData);
        
        return {
            riskScore: parseFloat((riskScore * 100).toFixed(2)),
            riskLevel: this.getRiskLevel(riskScore),
            isHighRisk: riskScore > this.noShowThreshold,
            recommendations: this.generateRecommendations(riskScore)
        };
    }

    extractFeatures(bookingData) {
        const date = new Date(bookingData.date);
        const hour = parseInt(bookingData.time.split(':')[0]);
        return [
            date.getDay() / 7,
            hour / 24,
            this.getSpecialtyIndex(bookingData.specialty) / 6,
            this.getDoctorPopularity(bookingData.doctor) / 10,
            this.analyzePatientHistory(bookingData.patientId) / 10,
            this.getSeasonalityFactor(date) / 10
        ];
    }

    calculateRiskStatistical(bookingData) {
        let risk = 0.05;
        const dayOfWeek = new Date(bookingData.date).getDay();
        const hour = parseInt(bookingData.time.split(':')[0]);

        // Day-based risk
        if (dayOfWeek === 1) risk += 0.15;
        else if (dayOfWeek === 0) risk += 0.12;
        else if ([2, 3, 4].includes(dayOfWeek)) risk += 0.03;

        // Time-based risk
        if (hour < 8) risk += 0.18;
        else if (hour >= 14 && hour <= 16) risk -= 0.02;

        return Math.max(0, Math.min(1, risk));
    }

    getRiskLevel(riskScore) {
        if (riskScore < 0.2) return 'Low Risk';
        if (riskScore < 0.35) return 'Medium Risk';
        if (riskScore < 0.6) return 'High Risk';
        return 'Critical Risk';
    }

    generateRecommendations(riskScore) {
        if (riskScore > 0.6) {
            return ['Schedule confirmation call', 'Send SMS reminder', 'Offer alternative slot'];
        } else if (riskScore > 0.35) {
            return ['Send SMS reminder 48h before', 'Email confirmation'];
        }
        return ['Standard email reminder'];
    }
}
```



## A.2 Notification & Booking Manager

```javascript
// Notification Manager
class NotificationManager {
    constructor(config = {}) {
        this.config = config;
        this.notificationLog = [];
    }

    async handleNotification(bookingData, riskScore, patient) {
        const notifications = [];
        notifications.push(this.sendEmailConfirmation(bookingData, patient, riskScore));

        if (riskScore >= 0.60) {
            notifications.push(this.schedulePatientCall(bookingData, patient));
            notifications.push(this.sendSMS(patient.phone, 
                `⚠️ Appointment: ${bookingData.date} at ${bookingData.time}. Please confirm.`));
        } else if (riskScore >= 0.35) {
            notifications.push(this.scheduleReminderSMS(patient, bookingData, [48, 24]));
        } else {
            notifications.push(this.scheduleReminderEmail(patient, bookingData, 24));
        }

        const results = await Promise.allSettled(notifications);
        return { success: results.every(r => r.status === 'fulfilled'), results };
    }

    async sendEmailConfirmation(bookingData, patient, riskScore) {
        const emailBody = `
            <h2>Appointment Confirmed</h2>
            <p>Date: ${bookingData.date}</p>
            <p>Time: ${bookingData.time}</p>
            <p>Doctor: ${bookingData.doctor}</p>
            <p>Please confirm your attendance or reschedule.</p>`;
        
        return this.sendEmail({
            to: patient.email,
            subject: `Appointment Confirmation - ${bookingData.date}`,
            html: emailBody
        });
    }

    async sendSMS(phone, message) {
        return new Promise(resolve => {
            console.log(`SMS to ${phone}: ${message}`);
            resolve({ success: true });
        });
    }

    async schedulePatientCall(bookingData, patient) {
        return { success: true, scheduled: true };
    }

    async scheduleReminderSMS(patient, bookingData, hours) {
        return Promise.all(hours.map(h => this.scheduleReminder(patient, bookingData, h, 'SMS')));
    }

    async scheduleReminderEmail(patient, bookingData, hours) {
        return this.scheduleReminder(patient, bookingData, hours, 'EMAIL');
    }

    async scheduleReminder(patient, bookingData, hours, type) {
        return new Promise(resolve => {
            const msg = `Reminder: Appointment with ${bookingData.doctor} in ${hours} hours`;
            console.log(`${type}: ${msg}`);
            resolve({ success: true });
        });
    }

    async sendEmail(options) {
        return new Promise(resolve => {
            console.log('Email sent:', options.to);
            resolve({ success: true });
        });
    }
}

// Booking Analyzer
class BookingAnalyzer {
    constructor(aiPredictor) {
        this.aiPredictor = aiPredictor;
    }

    async analyzeBooking(bookingData) {
        try {
            const riskAssessment = await this.aiPredictor.predictNoShowRisk(bookingData);
            const slotAnalysis = this.analyzeTimeSlot(bookingData);
            const doctorAnalysis = this.analyzeDoctorAvailability(bookingData);

            return {
                riskAssessment,
                slotAnalysis,
                doctorAnalysis,
                recommendation: riskAssessment.isHighRisk ? 'CONFIRM' : 'APPROVE'
            };
        } catch (error) {
            return { error: error.message, proceed: true };
        }
    }

    analyzeTimeSlot(bookingData) {
        const hour = parseInt(bookingData.time.split(':')[0]);
        const dayOfWeek = new Date(bookingData.date).getDay();
        
        return {
            timeEfficiency: this.getTimeEfficiency(hour),
            dayEfficiency: this.getDayEfficiency(dayOfWeek),
            peakHours: ['11:00', '14:00', '15:00'].includes(bookingData.time)
        };
    }

    getTimeEfficiency(hour) {
        if ((hour >= 11 && hour <= 13) || (hour >= 14 && hour <= 16)) {
            return { score: 0.95, label: 'Optimal' };
        }
        return { score: hour < 9 ? 0.60 : 0.85, label: hour < 9 ? 'Fair' : 'Good' };
    }

    getDayEfficiency(dayOfWeek) {
        const efficiency = {
            0: 0.70, 1: 0.75, 2: 0.85, 3: 0.90, 
            4: 0.88, 5: 0.80, 6: 0.65
        };
        return { score: efficiency[dayOfWeek], label: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][dayOfWeek] };
    }

    analyzeDoctorAvailability(bookingData) {
        const existingBookings = JSON.parse(
            localStorage.getItem('bookingHistory') || '{"bookings": []}'
        ).bookings;
        
        const doctorBookings = existingBookings.filter(b => 
            b.doctor === bookingData.doctor && b.date === bookingData.date
        ).length;

        return {
            doctorName: bookingData.doctor,
            totalBookingsToday: doctorBookings,
            workload: doctorBookings < 3 ? 'Light' : doctorBookings < 6 ? 'Moderate' : 'Heavy'
        };
    }
}
```

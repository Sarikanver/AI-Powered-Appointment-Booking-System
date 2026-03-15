/**
 * AI Appointment System Utilities
 * Helper functions for common operations
 */

class AIUtils {
    /**
     * Format time from 24-hour to 12-hour format
     */
    static formatTime(time24) {
        if (!time24) return '';
        
        const [hour, minute] = time24.split(':').map(Number);
        const period = hour >= 12 ? 'PM' : 'AM';
        const hour12 = hour % 12 || 12;
        
        return `${String(hour12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${period}`;
    }

    /**
     * Format date to readable string
     */
    static formatDate(dateStr) {
        const date = new Date(dateStr + 'T00:00:00');
        return date.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    }

    /**
     * Get day of week name
     */
    static getDayName(dateStr) {
        const date = new Date(dateStr + 'T00:00:00');
        return date.toLocaleDateString('en-US', { weekday: 'long' });
    }

    /**
     * Check if date is weekend
     */
    static isWeekend(dateStr) {
        const date = new Date(dateStr + 'T00:00:00');
        const day = date.getDay();
        return day === 0 || day === 6;
    }

    /**
     * Check if date is holiday (simple implementation)
     */
    static isHoliday(dateStr) {
        const holidays = [
            '2026-01-26', // Republic Day
            '2026-03-08', // Maha Shivaratri
            '2026-03-25', // Holi
            '2026-04-02', // Good Friday
            '2026-04-14', // Ambedkar Jayanti
            '2026-05-01', // May Day
            '2026-08-15', // Independence Day
            '2026-09-16', // Milad-un-Nabi
            '2026-10-02', // Gandhi Jayanti
            '2026-10-24', // Diwali
            '2026-11-01', // All Saints Day
            '2026-12-25', // Christmas
        ];
        return holidays.includes(dateStr);
    }

    /**
     * Get season from date
     */
    static getSeason(dateStr) {
        const date = new Date(dateStr + 'T00:00:00');
        const month = date.getMonth();
        
        if (month >= 2 && month <= 4) return 'Spring';
        if (month >= 5 && month <= 7) return 'Summer';
        if (month >= 8 && month <= 10) return 'Fall';
        return 'Winter';
    }

    /**
     * Calculate days until appointment
     */
    static daysUntilAppointment(dateStr) {
        const bookingDate = new Date(dateStr + 'T00:00:00');
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const timeDiff = bookingDate - today;
        return Math.ceil(timeDiff / (1000 * 3600 * 24));
    }

    /**
     * Get appointment urgency level
     */
    static getUrgencyLevel(dateStr) {
        const daysUntil = this.daysUntilAppointment(dateStr);
        
        if (daysUntil <= 1) return 'URGENT';
        if (daysUntil <= 7) return 'SOON';
        if (daysUntil <= 14) return 'SCHEDULED';
        return 'ADVANCE';
    }

    /**
     * Calculate booking score (0-100)
     */
    static calculateBookingScore(bookingData) {
        let score = 100;

        // Penalty for early morning
        const hour = parseInt(bookingData.time.split(':')[0]);
        if (hour < 9) score -= 15;
        if (hour < 8) score -= 5;

        // Penalty for weekend
        if (this.isWeekend(bookingData.date)) score -= 20;

        // Penalty for Monday
        if (this.getDayName(bookingData.date) === 'Monday') score -= 10;

        // Penalty for holiday
        if (this.isHoliday(bookingData.date)) score -= 25;

        // Penalty for high-risk specialties
        const riskSpecialties = ['Pediatrics', 'Dermatology'];
        if (riskSpecialties.includes(bookingData.specialty)) score -= 10;

        return Math.max(score, 0);
    }

    /**
     * Generate mock patient ID
     */
    static generatePatientId() {
        return 'P' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }

    /**
     * Generate booking ID
     */
    static generateBookingId() {
        const timestamp = new Date().getTime().toString(36).toUpperCase();
        const random = Math.random().toString(36).substr(2, 9).toUpperCase();
        return `APT-${timestamp}-${random}`;
    }

    /**
     * Validate email
     */
    static validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    /**
     * Validate phone
     */
    static validatePhone(phone) {
        const re = /^[0-9]{10}$/;
        return re.test(phone.replace(/\D/g, ''));
    }

    /**
     * Format phone number
     */
    static formatPhone(phone) {
        const digits = phone.replace(/\D/g, '');
        if (digits.length === 10) {
            return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
        }
        return phone;
    }

    /**
     * Get booking summary as text
     */
    static getBookingSummary(bookingData) {
        return `
Appointment Summary:
━━━━━━━━━━━━━━━━━━━━━
Date: ${this.formatDate(bookingData.date)} (${this.getDayName(bookingData.date)})
Time: ${this.formatTime(bookingData.time)}
Specialty: ${bookingData.specialty}
Doctor: ${bookingData.doctor}
Booking ID: ${bookingData.bookingId}
`.trim();
    }

    /**
     * Export booking to JSON
     */
    static exportBookingJSON(bookingData) {
        return JSON.stringify(bookingData, null, 2);
    }

    /**
     * Export booking to CSV
     */
    static exportBookingCSV(bookingDataArray) {
        if (!Array.isArray(bookingDataArray)) {
            bookingDataArray = [bookingDataArray];
        }

        const headers = Object.keys(bookingDataArray[0]);
        let csv = headers.join(',') + '\n';

        bookingDataArray.forEach(booking => {
            const values = headers.map(header => {
                const value = booking[header];
                return typeof value === 'string' && value.includes(',') 
                    ? `"${value}"` 
                    : value;
            });
            csv += values.join(',') + '\n';
        });

        return csv;
    }

    /**
     * Download file
     */
    static downloadFile(content, filename, type = 'text/plain') {
        const blob = new Blob([content], { type });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    /**
     * Copy to clipboard
     */
    static copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            AILogger.info('Copied to clipboard');
        }).catch(err => {
            AILogger.error('Failed to copy', err);
        });
    }

    /**
     * Get browser info
     */
    static getBrowserInfo() {
        return {
            userAgent: navigator.userAgent,
            vendor: navigator.vendor,
            language: navigator.language,
            platform: navigator.platform,
            cookiesEnabled: navigator.cookieEnabled,
            localStorage: typeof(Storage) !== "undefined",
            onLine: navigator.onLine
        };
    }

    /**
     * Check if offline
     */
    static isOffline() {
        return !navigator.onLine;
    }

    /**
     * Generate random color
     */
    static getRandomColor() {
        const colors = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b', '#fa709a'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    /**
     * Delay execution (ms)
     */
    static async delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Debounce function
     */
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * Throttle function
     */
    static throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    /**
     * Get initials from name
     */
    static getInitials(name) {
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    }

    /**
     * Format currency
     */
    static formatCurrency(amount, currency = 'INR') {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: currency
        }).format(amount);
    }

    /**
     * Get percentage color (red to green)
     */
    static getPercentageColor(percentage) {
        if (percentage >= 80) return '#10b981'; // Green
        if (percentage >= 60) return '#84cc16'; // Yellow-Green
        if (percentage >= 40) return '#f59e0b'; // Orange
        if (percentage >= 20) return '#ef4444'; // Red-Orange
        return '#dc2626'; // Red
    }

    /**
     * Log analytics event
     */
    static logAnalytics(eventName, eventData = {}) {
        const event = {
            timestamp: new Date().toISOString(),
            event: eventName,
            data: eventData,
            browser: this.getBrowserInfo()
        };

        AILogger.info('Analytics Event', event);

        // TODO: Send to analytics service
        // fetch('/api/analytics', {
        //     method: 'POST',
        //     body: JSON.stringify(event)
        // });
    }
}

/**
 * Notification system
 */
class Notification {
    static show(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: white;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 9999;
            animation: slideInRight 0.3s ease-out;
            font-size: 14px;
            font-weight: 500;
        `;

        const icons = {
            'success': '✓',
            'error': '✕',
            'warning': '!',
            'info': 'ℹ'
        };

        const colors = {
            'success': '#10b981',
            'error': '#ef4444',
            'warning': '#f59e0b',
            'info': '#3b82f6'
        };

        notification.innerHTML = `
            <div style="color: ${colors[type] || '#3b82f6'}; display: flex; align-items: center; gap: 10px;">
                <span style="font-weight: bold;">${icons[type] || 'ℹ'}</span>
                <span>${message}</span>
            </div>
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => notification.remove(), 300);
        }, duration);
    }

    static success(message) { this.show(message, 'success'); }
    static error(message) { this.show(message, 'error'); }
    static warning(message) { this.show(message, 'warning'); }
    static info(message) { this.show(message, 'info'); }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AIUtils, Notification };
}

// Store patient medical history
class PatientProfile {
    constructor(patientId) {
        this.patientId = patientId;
        this.medicalHistory = [];
        this.allergies = [];
        this.medications = [];
    }
}

try {
    aiModel.initialize();
} catch (error) {
    console.warn('Model failed, using fallback predictions');
}

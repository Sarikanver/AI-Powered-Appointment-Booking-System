/**
 * Enhanced Validation Module
 * Comprehensive input validation and error handling
 * 
 * Usage:
 *   const validator = new BookingValidator();
 *   const result = validator.validateBookingData(userInput);
 *   if (!result.valid) console.error(result.errors);
 */

class BookingValidator {
    constructor() {
        this.errors = [];
    }

    /**
     * Main validation entry point
     * @param {Object} data - Booking data to validate
     * @returns {Object} - { valid: boolean, errors: Array, warnings: Array }
     */
    validateBookingData(data) {
        this.errors = [];
        const warnings = [];

        // Check required fields
        this.validateRequired(data);
        
        // Validate individual fields
        this.validateDate(data.date);
        this.validateTime(data.time);
        this.validateEmail(data.email);
        this.validatePhone(data.phone);
        this.validateSpecialty(data.specialty);
        this.validateDoctor(data.doctor);
        this.validatePatientName(data.patientName);
        
        // Business logic validation
        this.validateDateTimeLogic(data.date, data.time, warnings);
        this.validateDoctorAvailability(data, warnings);

        return {
            valid: this.errors.length === 0,
            errors: this.errors,
            warnings: warnings,
            sanitized: this.sanitizeData(data)
        };
    }

    /**
     * Check all required fields are present
     */
    validateRequired(data) {
        const required = ['date', 'time', 'email', 'phone', 'specialty', 'doctor', 'patientName'];
        
        required.forEach(field => {
            if (!data[field] || data[field].toString().trim() === '') {
                this.errors.push(`${this.humanize(field)} is required`);
            }
        });
    }

    /**
     * Validate date format (YYYY-MM-DD) and logic
     */
    validateDate(date) {
        if (!date) return;

        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(date)) {
            this.errors.push('Date must be in YYYY-MM-DD format');
            return;
        }

        const selectedDate = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (isNaN(selectedDate)) {
            this.errors.push('Invalid date format');
            return;
        }

        if (selectedDate < today) {
            this.errors.push('Cannot book appointments in the past');
            return;
        }

        // Maximum booking window (90 days ahead)
        const maxDate = new Date(today);
        maxDate.setDate(maxDate.getDate() + 90);
        
        if (selectedDate > maxDate) {
            this.errors.push('Appointments can only be booked up to 90 days in advance');
            return;
        }
    }

    /**
     * Validate time format (HH:MM) and logic
     */
    validateTime(time) {
        if (!time) return;

        const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
        if (!timeRegex.test(time)) {
            this.errors.push('Time must be in HH:MM format (24-hour)');
            return;
        }

        const [hours, minutes] = time.split(':').map(Number);

        // Hospital operating hours (e.g., 8 AM to 6 PM)
        if (hours < 8 || (hours > 18 || (hours === 18 && minutes > 0))) {
            this.errors.push('Appointments available between 8:00 AM and 6:00 PM');
            return;
        }

        // Check 15-minute intervals
        if (minutes % 15 !== 0) {
            this.errors.push('Time must be in 15-minute intervals (00, 15, 30, 45)');
            return;
        }
    }

    /**
     * Validate email address
     */
    validateEmail(email) {
        if (!email) return;

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            this.errors.push('Invalid email address');
            return;
        }

        if (email.length > 254) {
            this.errors.push('Email address is too long');
        }
    }

    /**
     * Validate phone number
     */
    validatePhone(phone) {
        if (!phone) return;

        // Remove common separators for validation
        const cleanPhone = phone.replace(/[-.\s()]/g, '');
        
        // Allow 10-15 digits
        if (!/^\d{10,15}$/.test(cleanPhone)) {
            this.errors.push('Phone number must be 10-15 digits');
            return;
        }
    }

    /**
     * Validate patient name
     */
    validatePatientName(name) {
        if (!name) return;

        if (name.length < 2) {
            this.errors.push('Patient name must be at least 2 characters');
            return;
        }

        if (name.length > 100) {
            this.errors.push('Patient name is too long');
            return;
        }

        // Check for valid characters (letters, spaces, hyphens, apostrophes)
        if (!/^[a-zA-Z\s\-']+$/.test(name)) {
            this.errors.push('Patient name contains invalid characters');
        }
    }

    /**
     * Validate specialty
     */
    validateSpecialty(specialty) {
        if (!specialty) return;

        const validSpecialties = [
            'Cardiology', 'Dermatology', 'Neurology', 'Pediatrics',
            'Orthopedics', 'Psychiatry', 'General Practice', 'Dentistry'
        ];

        if (!validSpecialties.includes(specialty)) {
            this.errors.push(`Invalid specialty. Must be one of: ${validSpecialties.join(', ')}`);
        }
    }

    /**
     * Validate doctor
     */
    validateDoctor(doctor) {
        if (!doctor) return;

        if (typeof doctor !== 'string' || doctor.length < 2) {
            this.errors.push('Invalid doctor selection');
        }
    }

    /**
     * Validate date/time logic
     */
    validateDateTimeLogic(date, time, warnings) {
        if (!date || !time) return;

        const appointment = new Date(`${date}T${time}`);
        const now = new Date();
        const hoursUntil = (appointment - now) / (1000 * 60 * 60);

        // Warning: Less than 24 hours notice
        if (hoursUntil < 24) {
            warnings.push('Booking with less than 24 hours notice may have higher no-show risk');
        }

        // Check day of week (optional warning)
        const dayOfWeek = appointment.getDay();
        const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dayOfWeek];
        
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            warnings.push(`${dayName} appointments have different attendance patterns`);
        }
    }

    /**
     * Validate doctor availability (simulation)
     */
    validateDoctorAvailability(data, warnings) {
        // In production, check against actual doctor schedules
        // This is a placeholder
        if (data.time === '08:00' || data.time === '08:15') {
            warnings.push('Very early morning slots have higher no-show rates');
        }
    }

    /**
     * Sanitize data to prevent injection attacks
     */
    sanitizeData(data) {
        const sanitized = {};
        
        for (let [key, value] of Object.entries(data)) {
            if (typeof value === 'string') {
                // Remove HTML tags and trim
                sanitized[key] = value
                    .replace(/<[^>]*>/g, '')
                    .trim()
                    .substring(0, 500); // Limit length
            } else {
                sanitized[key] = value;
            }
        }
        
        return sanitized;
    }

    /**
     * Convert camelCase to human-readable
     */
    humanize(str) {
        return str
            .replace(/([A-Z])/g, ' $1')
            .replace(/^./, str => str.toUpperCase())
            .trim();
    }
}

/**
 * Smart Caching System for AI Predictions
 * Reduces redundant calculations and improves performance
 * 
 * Usage:
 *   const cache = new PredictionCache();
 *   const cached = cache.get('feature-hash');
 *   if (!cached) {
 *       const result = expensiveCalculation();
 *       cache.set('feature-hash', result);
 *   }
 */

class PredictionCache {
    constructor(options = {}) {
        this.cache = new Map();
        this.ttl = options.ttl || 5 * 60 * 1000; // 5 minutes default
        this.maxSize = options.maxSize || 1000; // Max 1000 items
        this.stats = {
            hits: 0,
            misses: 0,
            evictions: 0
        };
    }

    /**
     * Generate cache key from booking data
     */
    generateKey(bookingData) {
        const key = JSON.stringify({
            date: bookingData.date,
            time: bookingData.time,
            specialty: bookingData.specialty,
            doctorId: bookingData.doctor
        });
        
        // Simple hash
        return key.split('').reduce((hash, char) => {
            return ((hash << 5) - hash) + char.charCodeAt(0) | 0;
        }, 0).toString();
    }

    /**
     * Get value from cache
     * @returns {Object|null} - Cached value or null if not found/expired
     */
    get(key) {
        if (!this.cache.has(key)) {
            this.stats.misses++;
            return null;
        }

        const item = this.cache.get(key);
        
        // Check if expired
        if (Date.now() - item.timestamp > this.ttl) {
            this.cache.delete(key);
            this.stats.misses++;
            return null;
        }

        this.stats.hits++;
        // Update access time for LRU
        item.lastAccess = Date.now();
        return item.data;
    }

    /**
     * Set value in cache
     */
    set(key, data) {
        // Evict old items if cache is full
        if (this.cache.size >= this.maxSize) {
            this.evictLRU();
        }

        this.cache.set(key, {
            data,
            timestamp: Date.now(),
            lastAccess: Date.now()
        });
    }

    /**
     * Remove least recently used item
     */
    evictLRU() {
        let lruKey = null;
        let lruTime = Infinity;

        for (let [key, item] of this.cache.entries()) {
            if (item.lastAccess < lruTime) {
                lruTime = item.lastAccess;
                lruKey = key;
            }
        }

        if (lruKey) {
            this.cache.delete(lruKey);
            this.stats.evictions++;
        }
    }

    /**
     * Clear cache
     */
    clear() {
        this.cache.clear();
    }

    /**
     * Get cache statistics
     */
    getStats() {
        const total = this.stats.hits + this.stats.misses;
        const hitRate = total > 0 ? ((this.stats.hits / total) * 100).toFixed(2) : 0;
        
        return {
            ...this.stats,
            size: this.cache.size,
            maxSize: this.maxSize,
            hitRate: `${hitRate}%`,
            memoryUsage: this.estimateMemoryUsage()
        };
    }

    /**
     * Estimate memory usage (rough estimate)
     */
    estimateMemoryUsage() {
        let bytes = 0;
        for (let item of this.cache.values()) {
            bytes += JSON.stringify(item).length * 2; // 2 bytes per char (rough)
        }
        return `${(bytes / 1024).toFixed(2)} KB`;
    }

    /**
     * Cleanup expired items periodically
     */
    startCleanup(interval = 60000) {
        setInterval(() => {
            let cleaned = 0;
            for (let [key, item] of this.cache.entries()) {
                if (Date.now() - item.timestamp > this.ttl) {
                    this.cache.delete(key);
                    cleaned++;
                }
            }
            if (cleaned > 0) {
                console.log(`Cache cleanup: removed ${cleaned} expired items`);
            }
        }, interval);
    }
}

/**
 * Enhanced Error Handler
 * Provides consistent error handling and logging
 */

class ErrorHandler {
    static async handle(error, context = {}) {
        const errorLog = {
            timestamp: new Date().toISOString(),
            message: error.message,
            stack: error.stack,
            context: context,
            userAgent: navigator.userAgent
        };

        // Log to console in development
        if (process.env.NODE_ENV !== 'production') {
            console.error('Error:', errorLog);
        }

        // Store locally
        await this.storeError(errorLog);

        // Send to monitoring service (production)
        if (process.env.NODE_ENV === 'production') {
            await this.reportToMonitoring(errorLog);
        }

        return this.getUserFriendlyMessage(error);
    }

    static async storeError(errorLog) {
        // Store in IndexedDB or LocalStorage
        const errors = JSON.parse(localStorage.getItem('errors') || '[]');
        errors.push(errorLog);
        
        // Keep last 100 errors
        if (errors.length > 100) {
            errors.shift();
        }
        
        localStorage.setItem('errors', JSON.stringify(errors));
    }

    static async reportToMonitoring(errorLog) {
        try {
            await fetch('/api/errors', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(errorLog)
            });
        } catch (e) {
            console.error('Failed to report error:', e);
        }
    }

    static getUserFriendlyMessage(error) {
        const messages = {
            'ValidationError': 'Please check your input and try again',
            'NetworkError': 'Connection error. Please check your internet and retry',
            'TimeoutError': 'Request took too long. Please try again',
            'NotFoundError': 'The requested resource was not found',
            'UnauthorizedError': 'You are not authorized to perform this action',
            'ServerError': 'Server error. Please contact support'
        };

        return messages[error.constructor.name] || 'An unexpected error occurred. Please try again.';
    }
}

/**
 * Export classes for use in HTML
 */
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        BookingValidator,
        PredictionCache,
        ErrorHandler
    };
}

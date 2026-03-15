/**
 * AI Configuration and Settings
 * Manages all AI model parameters and tuning options
 */

const AI_CONFIG = {
    // No-Show Risk Thresholds
    riskThresholds: {
        low: { min: 0, max: 0.2, label: 'Low Risk', color: '#10b981' },
        medium: { min: 0.2, max: 0.35, label: 'Medium Risk', color: '#f59e0b' },
        high: { min: 0.35, max: 0.6, label: 'High Risk', color: '#ef4444' },
        critical: { min: 0.6, max: 1, label: 'Critical Risk', color: '#dc2626' }
    },

    // Model Parameters
    model: {
        inputShape: 6,
        layers: [
            { units: 16, activation: 'relu', dropout: 0.2 },
            { units: 8, activation: 'relu', dropout: 0 },
            { units: 1, activation: 'sigmoid' }
        ],
        learningRate: 0.05,
        optimizer: 'adam',
        loss: 'binaryCrossentropy',
        metrics: ['accuracy'],
        epochs: 10,
        batchSize: 32
    },

    // Feature Extraction Settings
    features: {
        dayOfWeek: { weight: 0.15, enabled: true },
        timeOfDay: { weight: 0.20, enabled: true },
        specialty: { weight: 0.12, enabled: true },
        doctorPopularity: { weight: 0.18, enabled: true },
        patientHistory: { weight: 0.25, enabled: true },
        seasonality: { weight: 0.10, enabled: true }
    },

    // Booking Analysis Settings
    analysis: {
        optimalTimeSlots: ['11:00', '14:00', '15:00'],
        riskySlotsEarly: true, // Flag early morning bookings
        considerWeekends: true,
        analyzeDoctor Workload: true,
        maxBookingsPerDay: 12
    },

    // Recommendations Settings
    recommendations: {
        enableAlternativeSlots: true,
        enableConfirmationCalls: true,
        enableReminderSms: true,
        enablePatientHistory: true
    },

    // Data Storage Settings
    storage: {
        maxHistoricalRecords: 10000,
        cacheResults: true,
        cacheDuration: 3600000, // 1 hour
        autoBackup: true
    },

    // API Keys and Endpoints
    api: {
        supabaseUrl: 'https://wrhpvuosunzourmryuwn.supabase.co',
        supabaseKey: 'sb_secret_i8Pe3ISpxeRYENhw4uIspA_bKUw9oO6',
        modelEndpoint: '/api/predict',
        analyticsEndpoint: '/api/analytics'
    },

    // Debug and Logging
    debug: {
        enabled: true,
        logLevel: 'info', // 'debug', 'info', 'warn', 'error'
        logToConsole: true,
        logToServer: false
    },

    // Performance Settings
    performance: {
        useWorkers: false, // Use Web Workers for heavy computation
        enableGPU: false, // GPU acceleration (if available)
        timeoutMs: 5000, // Analysis timeout
        enableCache: true
    }
};

/**
 * AI Logger Utility
 */
class AILogger {
    static log(level, message, data = null) {
        const timestamp = new Date().toISOString();
        const prefix = `[${timestamp}] [${level.toUpperCase()}]`;

        const logMessage = data 
            ? `${prefix} ${message}:`, data
            : `${prefix} ${message}`;

        if (AI_CONFIG.debug.logToConsole) {
            if (level === 'error') {
                console.error(logMessage);
            } else if (level === 'warn') {
                console.warn(logMessage);
            } else {
                console.log(logMessage);
            }
        }

        if (AI_CONFIG.debug.logToServer && level === 'error') {
            // Send errors to server for monitoring
            AILogger.sendToServer(prefix, message, data);
        }
    }

    static debug(message, data) {
        if (AI_CONFIG.debug.logLevel === 'debug') {
            this.log('debug', message, data);
        }
    }

    static info(message, data) {
        if (['debug', 'info'].includes(AI_CONFIG.debug.logLevel)) {
            this.log('info', message, data);
        }
    }

    static warn(message, data) {
        if (['debug', 'info', 'warn'].includes(AI_CONFIG.debug.logLevel)) {
            this.log('warn', message, data);
        }
    }

    static error(message, data) {
        this.log('error', message, data);
    }

    static sendToServer(prefix, message, data) {
        // TODO: Implement server-side logging
        // fetch('/api/logs', {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify({ prefix, message, data })
        // });
    }
}

/**
 * AI Configuration Manager
 */
class ConfigManager {
    static getConfig(path = null) {
        if (!path) return AI_CONFIG;

        const keys = path.split('.');
        let value = AI_CONFIG;

        for (const key of keys) {
            value = value[key];
            if (value === undefined) return null;
        }

        return value;
    }

    static setConfig(path, value) {
        const keys = path.split('.');
        const lastKey = keys.pop();

        let obj = AI_CONFIG;
        for (const key of keys) {
            if (!(key in obj)) obj[key] = {};
            obj = obj[key];
        }

        obj[lastKey] = value;
        AILogger.info(`Config updated: ${path}`, value);
    }

    static resetToDefaults() {
        // Reset to default configuration
        localStorage.removeItem('ai_config');
        AILogger.info('Configuration reset to defaults');
    }

    static exportConfig() {
        return JSON.stringify(AI_CONFIG, null, 2);
    }

    static importConfig(configJson) {
        try {
            const config = JSON.parse(configJson);
            Object.assign(AI_CONFIG, config);
            AILogger.info('Configuration imported successfully');
            return true;
        } catch (error) {
            AILogger.error('Failed to import configuration', error);
            return false;
        }
    }
}

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AI_CONFIG, AILogger, ConfigManager };
}

// AI Configuration and constants

window.aiConfig = {
    MODEL_NAME: 'Hospital_NoShow_Predictor_v1.0',
    VERSION: '1.0.0',
    CONFIDENCE_THRESHOLD: 0.85,
    
    // Risk factors weights
    WEIGHTS: {
        TIME_SLOT: 0.25,
        DAY_OF_WEEK: 0.20,
        DOCTOR_RELIABILITY: 0.20,
        MEDICINE_TYPE: 0.15,
        PATIENT_HISTORY: 0.20
    },
    
    // Risk level thresholds
    RISK_LEVELS: {
        VERY_LOW: { min: 0, max: 20, label: 'Very Low' },
        LOW: { min: 20, max: 35, label: 'Low' },
        MEDIUM: { min: 35, max: 50, label: 'Medium' },
        HIGH: { min: 50, max: 70, label: 'High' },
        VERY_HIGH: { min: 70, max: 100, label: 'Very High' }
    },
    
    // Time slot reliability
    TIME_SLOTS: {
        MORNING: { range: [9, 12], reliability: 0.92 },
        AFTERNOON: { range: [14, 17], reliability: 0.78 },
        EVENING: { range: [17, 19], reliability: 0.65 }
    }
};

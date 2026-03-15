/**
 * AI Configuration Sample & Reference
 * Shows various configuration options and how to use them
 */

// ============================================================
// SAMPLE 1: Conservative Risk Assessment (Healthcare Critical)
// ============================================================
const CONSERVATIVE_CONFIG = {
    riskThresholds: {
        low: { min: 0, max: 0.15, label: 'Low Risk', color: '#10b981' },
        medium: { min: 0.15, max: 0.30, label: 'Medium Risk', color: '#f59e0b' },
        high: { min: 0.30, max: 0.50, label: 'High Risk', color: '#ef4444' },
        critical: { min: 0.50, max: 1, label: 'Critical Risk', color: '#dc2626' }
    },
    features: {
        dayOfWeek: { weight: 0.20, enabled: true },
        timeOfDay: { weight: 0.25, enabled: true },
        specialty: { weight: 0.10, enabled: true },
        doctorPopularity: { weight: 0.15, enabled: true },
        patientHistory: { weight: 0.25, enabled: true },
        seasonality: { weight: 0.05, enabled: true }
    },
    recommendations: {
        enableAlternativeSlots: true,
        enableConfirmationCalls: true,
        enableReminderSms: true,
        enablePatientHistory: true
    }
};

// ============================================================
// SAMPLE 2: Aggressive Risk Assessment (High Volume Clinic)
// ============================================================
const AGGRESSIVE_CONFIG = {
    riskThresholds: {
        low: { min: 0, max: 0.30, label: 'Low Risk', color: '#10b981' },
        medium: { min: 0.30, max: 0.50, label: 'Medium Risk', color: '#f59e0b' },
        high: { min: 0.50, max: 0.75, label: 'High Risk', color: '#ef4444' },
        critical: { min: 0.75, max: 1, label: 'Critical Risk', color: '#dc2626' }
    },
    features: {
        dayOfWeek: { weight: 0.10, enabled: true },
        timeOfDay: { weight: 0.15, enabled: true },
        specialty: { weight: 0.15, enabled: true },
        doctorPopularity: { weight: 0.20, enabled: true },
        patientHistory: { weight: 0.30, enabled: true },
        seasonality: { weight: 0.10, enabled: true }
    },
    recommendations: {
        enableAlternativeSlots: false,
        enableConfirmationCalls: false,
        enableReminderSms: true,
        enablePatientHistory: true
    }
};

// ============================================================
// SAMPLE 3: Balanced Configuration (General Practice)
// ============================================================
const BALANCED_CONFIG = {
    riskThresholds: {
        low: { min: 0, max: 0.25, label: 'Low Risk', color: '#10b981' },
        medium: { min: 0.25, max: 0.40, label: 'Medium Risk', color: '#f59e0b' },
        high: { min: 0.40, max: 0.65, label: 'High Risk', color: '#ef4444' },
        critical: { min: 0.65, max: 1, label: 'Critical Risk', color: '#dc2626' }
    },
    features: {
        dayOfWeek: { weight: 0.15, enabled: true },
        timeOfDay: { weight: 0.20, enabled: true },
        specialty: { weight: 0.12, enabled: true },
        doctorPopularity: { weight: 0.18, enabled: true },
        patientHistory: { weight: 0.25, enabled: true },
        seasonality: { weight: 0.10, enabled: true }
    },
    recommendations: {
        enableAlternativeSlots: true,
        enableConfirmationCalls: true,
        enableReminderSms: true,
        enablePatientHistory: true
    }
};

// ============================================================
// SAMPLE 4: Development Configuration (Testing & Debug)
// ============================================================
const DEVELOPMENT_CONFIG = {
    debug: {
        enabled: true,
        logLevel: 'debug',
        logToConsole: true,
        logToServer: false
    },
    model: {
        epochs: 20,  // More training
        batchSize: 16,  // Smaller batches
        learningRate: 0.01  // Slower learning
    },
    performance: {
        useWorkers: false,
        enableGPU: false,
        timeoutMs: 10000,  // Longer timeout for debugging
        enableCache: false  // No caching in dev
    }
};

// ============================================================
// SAMPLE 5: Production Configuration (Optimized)
// ============================================================
const PRODUCTION_CONFIG = {
    debug: {
        enabled: false,
        logLevel: 'error',  // Only errors
        logToConsole: false,
        logToServer: true  // Send errors to server
    },
    model: {
        epochs: 10,
        batchSize: 32,
        learningRate: 0.05
    },
    performance: {
        useWorkers: true,  // Use web workers
        enableGPU: true,   // GPU acceleration if available
        timeoutMs: 5000,
        enableCache: true  // Cache results
    },
    storage: {
        maxHistoricalRecords: 50000,
        autoBackup: true
    }
};

// ============================================================
// CONFIGURATION PRESET LOADER
// ============================================================

class ConfigPresets {
    /**
     * Apply a preset configuration
     */
    static applyPreset(presetName) {
        const presets = {
            'conservative': CONSERVATIVE_CONFIG,
            'aggressive': AGGRESSIVE_CONFIG,
            'balanced': BALANCED_CONFIG,
            'development': DEVELOPMENT_CONFIG,
            'production': PRODUCTION_CONFIG
        };

        const preset = presets[presetName.toLowerCase()];
        if (!preset) {
            AILogger.warn(`Preset '${presetName}' not found. Available: ${Object.keys(presets).join(', ')}`);
            return false;
        }

        // Merge preset into main config
        Object.assign(AI_CONFIG, preset);
        AILogger.info(`Configuration preset applied: ${presetName}`);
        return true;
    }

    /**
     * Get available presets
     */
    static getAvailablePresets() {
        return ['conservative', 'aggressive', 'balanced', 'development', 'production'];
    }

    /**
     * Get preset description
     */
    static getPresetDescription(presetName) {
        const descriptions = {
            'conservative': 'Strict risk assessment - flags more bookings as risky. Best for critical healthcare.',
            'aggressive': 'Lenient risk assessment - allows more bookings. Best for high-volume clinics.',
            'balanced': 'Default balanced approach - good for most scenarios.',
            'development': 'Debug configuration with detailed logging - for development/testing.',
            'production': 'Optimized for production - caching enabled, minimal logging.'
        };

        return descriptions[presetName.toLowerCase()] || 'Unknown preset';
    }
}

// ============================================================
// CUSTOM CONFIGURATION BUILDER
// ============================================================

class ConfigBuilder {
    constructor() {
        this.config = JSON.parse(JSON.stringify(AI_CONFIG));  // Deep copy
    }

    /**
     * Set risk threshold
     */
    setThreshold(level, min, max) {
        this.config.riskThresholds[level] = {
            ...this.config.riskThresholds[level],
            min: min,
            max: max
        };
        return this;
    }

    /**
     * Set feature weight
     */
    setFeatureWeight(feature, weight) {
        if (this.config.features[feature]) {
            this.config.features[feature].weight = weight;
        }
        return this;
    }

    /**
     * Enable/disable feature
     */
    setFeatureEnabled(feature, enabled) {
        if (this.config.features[feature]) {
            this.config.features[feature].enabled = enabled;
        }
        return this;
    }

    /**
     * Set model parameter
     */
    setModelParam(param, value) {
        this.config.model[param] = value;
        return this;
    }

    /**
     * Enable debug logging
     */
    enableDebug(level = 'debug') {
        this.config.debug.enabled = true;
        this.config.debug.logLevel = level;
        return this;
    }

    /**
     * Disable debug logging
     */
    disableDebug() {
        this.config.debug.enabled = false;
        return this;
    }

    /**
     * Get configured settings
     */
    build() {
        return this.config;
    }

    /**
     * Apply configuration
     */
    apply() {
        Object.assign(AI_CONFIG, this.config);
        AILogger.info('Custom configuration applied');
        return this;
    }

    /**
     * Export as JSON
     */
    export() {
        return JSON.stringify(this.config, null, 2);
    }
}

// ============================================================
// USAGE EXAMPLES
// ============================================================

/**
 * Example 1: Apply Conservative Preset
 * 
 * ConfigPresets.applyPreset('conservative');
 * // All bookings analyzed with stricter thresholds
 */

/**
 * Example 2: Apply Development Config
 * 
 * ConfigPresets.applyPreset('development');
 * // Full debug logging enabled
 */

/**
 * Example 3: Build Custom Configuration
 * 
 * new ConfigBuilder()
 *     .setFeatureWeight('patientHistory', 0.35)
 *     .setFeatureWeight('timeOfDay', 0.15)
 *     .setThreshold('high', 0.40, 0.60)
 *     .enableDebug('info')
 *     .apply();
 */

/**
 * Example 4: Environment-based Configuration
 * 
 * function setupConfig() {
 *     if (window.location.hostname === 'localhost') {
 *         ConfigPresets.applyPreset('development');
 *     } else {
 *         ConfigPresets.applyPreset('production');
 *     }
 * }
 * 
 * // Call on page load
 * setupConfig();
 */

/**
 * Example 5: Dynamic Configuration Select
 * 
 * const presetSelect = document.getElementById('configPreset');
 * presetSelect.addEventListener('change', (e) => {
 *     ConfigPresets.applyPreset(e.target.value);
 * });
 */

// ============================================================
// CONFIGURATION VALIDATION
// ============================================================

class ConfigValidator {
    /**
     * Validate configuration object
     */
    static validate(config) {
        const errors = [];

        // Validate thresholds
        const thresholds = Object.values(config.riskThresholds || {});
        thresholds.forEach(t => {
            if (t.min < 0 || t.max > 1 || t.min >= t.max) {
                errors.push(`Invalid threshold: min=${t.min}, max=${t.max}`);
            }
        });

        // Validate feature weights
        const weights = Object.values(config.features || {})
            .map(f => f.weight)
            .reduce((a, b) => a + b, 0);
        
        if (Math.abs(weights - 1.0) > 0.01) {
            errors.push(`Feature weights don't sum to 1.0 (total: ${weights})`);
        }

        // Validate model parameters
        if (config.model) {
            if (config.model.learningRate <= 0) {
                errors.push('Learning rate must be positive');
            }
            if (config.model.epochs < 1) {
                errors.push('Epochs must be at least 1');
            }
        }

        return {
            valid: errors.length === 0,
            errors: errors
        };
    }

    /**
     * Log validation results
     */
    static logResults(result) {
        if (result.valid) {
            AILogger.info('Configuration is valid');
        } else {
            AILogger.error('Configuration validation failed', result.errors);
        }
    }
}

// ============================================================
// EXPORT & USAGE
// ============================================================

/**
 * Get config summary
 * 
 * function printConfigSummary() {
 *     console.log('=== Current Configuration ===');
 *     console.log('Risk Thresholds:', AI_CONFIG.riskThresholds);
 *     console.log('Feature Weights:', AI_CONFIG.features);
 *     console.log('Debug Enabled:', AI_CONFIG.debug.enabled);
 *     console.log('Cache Enabled:', AI_CONFIG.performance.enableCache);
 * }
 */

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        CONSERVATIVE_CONFIG,
        AGGRESSIVE_CONFIG,
        BALANCED_CONFIG,
        DEVELOPMENT_CONFIG,
        PRODUCTION_CONFIG,
        ConfigPresets,
        ConfigBuilder,
        ConfigValidator
    };
}

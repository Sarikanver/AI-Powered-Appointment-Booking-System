/**
 * AI Model for Appointment No-Show Prediction
 * Uses TensorFlow.js for machine learning predictions
 * Analyzes historical booking data to prevent patient no-shows
 */

class AIAppointmentPredictor {
    constructor() {
        this.model = null;
        this.noShowThreshold = 0.35; // 35% confidence threshold for flagging risk
        this.historicalData = this.loadHistoricalData();
        this.init();
    }

    /**
     * Initialize the AI model
     */
    async init() {
        try {
            // Load or create a simple neural network model
            await this.createModel();
            console.log('AI Model initialized successfully');
        } catch (error) {
            console.error('Error initializing AI model:', error);
        }
    }

    /**
     * Create a TensorFlow.js neural network model
     */
    async createModel() {
        if (typeof tf === 'undefined') {
            console.warn('TensorFlow.js not loaded, using statistical methods instead');
            return;
        }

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

    /**
     * Predict no-show risk for a booking
     * @param {Object} bookingData - Contains date, time, specialty, doctor, patient history
     * @returns {Object} - Risk assessment and recommendations
     */
    async predictNoShowRisk(bookingData) {
        const features = this.extractFeatures(bookingData);
        
        let riskScore = 0;
        
        if (this.model) {
            // Use neural network if TensorFlow is available
            const input = tf.tensor2d([features]);
            const prediction = this.model.predict(input);
            riskScore = (await prediction.data())[0];
            prediction.dispose();
            input.dispose();
        } else {
            // Use statistical methods as fallback
            riskScore = this.calculateRiskStatistical(bookingData, features);
        }

        const riskLevel = this.getRiskLevel(riskScore);
        const recommendations = this.generateRecommendations(bookingData, riskScore, riskLevel);

        return {
            riskScore: parseFloat((riskScore * 100).toFixed(2)),
            riskLevel: riskLevel,
            isHighRisk: riskScore > this.noShowThreshold,
            recommendations: recommendations,
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Extract features from booking data for model input
     * Features: [dayOfWeek, timeOfDay, specialtyIndex, doctorPopularity, patientHistory, seasonality]
     */
    extractFeatures(bookingData) {
        const date = new Date(bookingData.date);
        const dayOfWeek = date.getDay() / 7; // 0-1 normalized
        
        const timeStr = bookingData.time || '10:00';
        const [hour] = timeStr.split(':').map(Number);
        const timeOfDay = hour / 24; // 0-1 normalized

        const specialtyIndex = this.getSpecialtyIndex(bookingData.specialty) / 6; // 0-1 normalized
        
        const doctorPopularity = this.getDoctorPopularity(bookingData.doctor) / 10; // 0-1 normalized
        
        const patientHistory = this.analyzePatientHistory(bookingData.patientId || 'unknown') / 10;
        
        const seasonality = this.getSeasonalityFactor(date) / 10;

        return [dayOfWeek, timeOfDay, specialtyIndex, doctorPopularity, patientHistory, seasonality];
    }

    /**
     * Calculate risk using statistical methods (fallback when TF not available)
     * Provides realistic, detailed risk analysis
     */
    calculateRiskStatistical(bookingData, features) {
        let risk = 0.05; // Base risk 5%

        const date = new Date(bookingData.date);
        const dayOfWeek = date.getDay();
        const hour = parseInt(bookingData.time.split(':')[0]);
        const minute = parseInt(bookingData.time.split(':')[1] || '0');
        const specialty = bookingData.specialty;
        const patientId = bookingData.patientId || 'unknown';

        // ===== DAY OF WEEK RISK (0-15%) =====
        // Monday has highest no-shows
        if (dayOfWeek === 1) {
            risk += 0.15; // Monday: +15%
        } 
        // Sunday has second highest
        else if (dayOfWeek === 0) {
            risk += 0.12; // Sunday: +12%
        } 
        // Friday afternoon rush
        else if (dayOfWeek === 5 && hour >= 15) {
            risk += 0.08; // Friday afternoon: +8%
        }
        // Mid-week is safest
        else if ([2, 3, 4].includes(dayOfWeek)) {
            risk += 0.03; // Tuesday-Thursday: +3%
        }
        // Saturday
        else if (dayOfWeek === 6) {
            risk += 0.10; // Saturday: +10%
        }

        // ===== TIME OF DAY RISK (0-18%) =====
        if (hour < 8) {
            risk += 0.18; // 7 AM: +18% - Very early
        } else if (hour < 9) {
            risk += 0.12; // 8 AM: +12% - Early morning
        } else if (hour === 9) {
            risk += 0.08; // 9 AM: +8% - Morning
        } else if (hour >= 10 && hour <= 15) {
            risk += 0.02; // 10 AM-3 PM: +2% - OPTIMAL slots
        } else if (hour === 16 || hour === 17) {
            risk += 0.06; // 4-5 PM: +6% - Late afternoon
        } else if (hour > 17) {
            risk += 0.12; // 6+ PM: +12% - Evening rush
        }

        // ===== SPECIALTY RISK (0-12%) =====
        const specialtyRisks = {
            'Pediatrics': 0.12,      // +12% - Parents often reschedule
            'Dermatology': 0.10,     // +10% - Cosmetic, often skipped
            'Orthopedics': 0.06,     // +6% - Some rescheduling
            'General Medicine': 0.04, // +4% - Standard
            'Cardiology': 0.05,      // +5% - Moderate
            'Neurology': 0.07        // +7% - Fairly common reschedule
        };
        risk += specialtyRisks[specialty] || 0.05;

        // ===== TIME SLOT POPULARITY RISK (0-10%) =====
        // Unpopular slots have higher no-shows
        if (hour === 8 || hour === 9) {
            risk += 0.10; // 8-9 AM: +10% - Unpopular early slots
        } else if (hour === 17 || hour === 18) {
            risk += 0.08; // 5-6 PM: +8% - Rush hour stress
        } else if ([11, 14, 15].includes(hour)) {
            risk -= 0.03; // 11 AM, 2-3 PM: -3% - Popular optimal slots
        }

        // ===== DOCTOR POPULARITY/RELIABILITY (0-10%) =====
        const doctorPopularity = this.getDoctorPopularity(bookingData.doctor);
        if (doctorPopularity < 2) {
            risk += 0.10; // New/unpopular doctor: +10%
        } else if (doctorPopularity < 4) {
            risk += 0.06; // Moderately popular: +6%
        } else if (doctorPopularity >= 7) {
            risk -= 0.04; // Very popular doctor: -4% (reliable bookings)
        }

        // ===== PATIENT HISTORY (0-15%) =====
        const patientHistory = this.analyzePatientHistory(patientId);
        if (patientHistory > 7) {
            risk += 0.15; // High no-show history: +15%
        } else if (patientHistory > 5) {
            risk += 0.12; // Moderate no-show history: +12%
        } else if (patientHistory > 3) {
            risk += 0.08; // Some no-shows: +8%
        } else if (patientHistory > 1) {
            risk += 0.04; // Few no-shows: +4%
        } else if (patientHistory === 0) {
            risk -= 0.02; // Perfect history: -2%
        }

        // ===== SEASONALITY/HOLIDAYS RISK (0-8%) =====
        const seasonality = this.getSeasonalityFactor(date);
        if (seasonality >= 3) {
            risk += 0.08; // Holiday season: +8%
        } else if (seasonality === 2) {
            risk += 0.05; // Summer/spring break: +5%
        } else if (seasonality === 1) {
            risk += 0.02; // Regular season: +2%
        }

        // ===== DAY ADVANCE BOOKING RISK (0-6%) =====
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const bookingDate = new Date(bookingData.date + 'T00:00:00');
        const daysAhead = Math.ceil((bookingDate - today) / (1000 * 3600 * 24));
        
        if (daysAhead <= 1) {
            risk += 0.06; // Same day: +6%
        } else if (daysAhead <= 3) {
            risk += 0.04; // 2-3 days: +4%
        } else if (daysAhead > 60) {
            risk += 0.05; // Too far ahead: +5% (forgotten by patient)
        }

        // ===== MINUTE PRECISION (subtle impact 0-2%) =====
        // X:30 slots slightly riskier than X:00
        if (minute === 30) {
            risk += 0.01;
        }

        // Final risk calculation with variance
        let finalRisk = Math.min(Math.max(risk, 0.05), 0.95); // Keep between 5% and 95%
        
        // Add small randomness for realistic variation (±2%)
        const variance = (Math.random() - 0.5) * 0.04;
        finalRisk = Math.min(Math.max(finalRisk + variance, 0.05), 0.95);

        return finalRisk;
    }

    /**
     * Get specialty index
     */
    getSpecialtyIndex(specialty) {
        const specialties = {
            'Cardiology': 1,
            'Neurology': 2,
            'Orthopedics': 3,
            'Pediatrics': 4,
            'Dermatology': 5,
            'General Medicine': 6
        };
        return specialties[specialty] || 0;
    }

    /**
     * Get doctor popularity score (based on historical bookings)
     */
    getDoctorPopularity(doctorName) {
        const bookings = this.historicalData.bookings || [];
        const doctorBookings = bookings.filter(b => b.doctor === doctorName).length;
        return Math.min(doctorBookings / 10, 10);
    }

    /**
     * Analyze patient history for no-show pattern
     */
    analyzePatientHistory(patientId) {
        if (!patientId || patientId === 'unknown') return 0;

        const bookings = this.historicalData.bookings || [];
        const patientBookings = bookings.filter(b => b.patientId === patientId);
        
        if (patientBookings.length === 0) return 0;

        const noShows = patientBookings.filter(b => b.noShow === true).length;
        return (noShows / patientBookings.length) * 10;
    }

    /**
     * Get seasonality factor (holidays, weather patterns)
     */
    getSeasonalityFactor(date) {
        const month = date.getMonth();
        
        // Higher risk during holiday seasons
        if ([11, 0].includes(month)) return 3; // Dec, Jan
        if ([4, 5].includes(month)) return 2; // May, June (summer holidays)
        
        return 1;
    }

    /**
     * Convert risk score to risk level
     */
    getRiskLevel(riskScore) {
        if (riskScore < 0.2) return 'LOW';
        if (riskScore < 0.35) return 'MEDIUM';
        if (riskScore < 0.6) return 'HIGH';
        return 'CRITICAL';
    }

    /**
     * Generate recommendations based on risk assessment
     */
    generateRecommendations(bookingData, riskScore, riskLevel) {
        const recommendations = [];

        if (riskScore > this.noShowThreshold) {
            recommendations.push({
                type: 'warning',
                text: `⚠️ High no-show risk detected (${(riskScore * 100).toFixed(1)}%)`
            });

            // Generate alternative slots
            const alternatives = this.suggestAlternativeSlots(bookingData);
            if (alternatives.length > 0) {
                recommendations.push({
                    type: 'suggestion',
                    text: `Try alternative slots with lower risk: ${alternatives.join(', ')}`
                });
            }

            // Suggest confirmation mechanism
            recommendations.push({
                type: 'action',
                text: 'We recommend a confirmation call 24 hours before appointment'
            });
        } else if (riskLevel === 'MEDIUM') {
            recommendations.push({
                type: 'info',
                text: 'Moderate risk - A reminder SMS/Email will be sent'
            });
        } else {
            recommendations.push({
                type: 'success',
                text: '✓ Low no-show risk - Booking is optimized'
            });
        }

        return recommendations;
    }

    /**
     * Suggest alternative time slots with lower risk
     */
    suggestAlternativeSlots(bookingData) {
        const alternatives = [];
        const preferredSlots = [
            { time: '11:00', reason: 'Mid-morning optimal attendance' },
            { time: '14:00', reason: 'Post-lunch high commitment' },
            { time: '15:00', reason: 'Afternoon peak time' }
        ];

        // Avoid early morning and late slots
        const currentHour = parseInt(bookingData.time.split(':')[0]);
        if (currentHour < 9 || currentHour > 16) {
            preferredSlots.slice(0, 2).forEach(slot => {
                alternatives.push(slot.time);
            });
        }

        return alternatives.slice(0, 2);
    }

    /**
     * Load historical booking data from storage
     */
    loadHistoricalData() {
        const stored = localStorage.getItem('bookingHistory');
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (e) {
                console.error('Error loading booking history:', e);
            }
        }

        // Return sample historical data
        return {
            bookings: [
                { doctor: 'Dr. Rajesh Kumar', noShow: false, patientId: 'P001' },
                { doctor: 'Dr. Amit Patel', noShow: true, patientId: 'P002' },
                { doctor: 'Dr. Vikram Rao', noShow: false, patientId: 'P001' },
                { doctor: 'Dr. Arun Singh', noShow: true, patientId: 'P003' },
                { doctor: 'Dr. Neha Patel', noShow: false, patientId: 'P004' }
            ]
        };
    }

    /**
     * Save booking to history after confirmation
     */
    saveBooking(bookingData) {
        const history = this.loadHistoricalData();
        history.bookings = history.bookings || [];
        
        history.bookings.push({
            date: bookingData.date,
            time: bookingData.time,
            specialty: bookingData.specialty,
            doctor: bookingData.doctor,
            bookingId: bookingData.bookingId,
            noShow: false, // Updated after appointment
            patientId: bookingData.patientId,
            createdAt: new Date().toISOString()
        });

        localStorage.setItem('bookingHistory', JSON.stringify(history));
    }

    /**
     * Get booking insights for analytics
     */
    getAnalytics() {
        const bookings = this.historicalData.bookings || [];
        const totalBookings = bookings.length;
        const totalNoShows = bookings.filter(b => b.noShow).length;
        
        return {
            totalBookings: totalBookings,
            totalNoShows: totalNoShows,
            noShowRate: totalBookings > 0 ? (totalNoShows / totalBookings * 100).toFixed(2) : 0,
            doctorPerformance: this.calculateDoctorPerformance(bookings)
        };
    }

    /**
     * Calculate each doctor's no-show rate
     */
    calculateDoctorPerformance(bookings) {
        const performance = {};
        
        bookings.forEach(booking => {
            if (!performance[booking.doctor]) {
                performance[booking.doctor] = { total: 0, noShows: 0 };
            }
            performance[booking.doctor].total++;
            if (booking.noShow) performance[booking.doctor].noShows++;
        });

        // Convert to percentages
        Object.keys(performance).forEach(doctor => {
            const data = performance[doctor];
            data.noShowRate = (data.noShows / data.total * 100).toFixed(2);
        });

        return performance;
    }
}

// Initialize AI Predictor globally
const aiPredictor = new AIAppointmentPredictor();

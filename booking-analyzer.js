/**
 * Booking Analysis Module
 * Analyzes patient booking patterns and provides AI-driven recommendations
 */

class BookingAnalyzer {
    constructor(aiPredictor) {
        this.aiPredictor = aiPredictor;
        this.bookingCache = new Map();
    }

    /**
     * Perform comprehensive analysis on booking confirmation
     */
    async analyzeBooking(bookingData) {
        try {
            // Get AI risk prediction
            const riskAssessment = await this.aiPredictor.predictNoShowRisk({
                ...bookingData,
                patientId: this.getPatientId(bookingData)
            });

            // Analyze time slot efficiency
            const slotAnalysis = this.analyzeTimeSlot(bookingData);

            // Check for double bookings or conflicts
            const conflicts = this.checkConflicts(bookingData);

            // Get doctor availability and load
            const doctorAnalysis = this.analyzeDoctorAvailability(bookingData);

            return {
                riskAssessment: riskAssessment,
                slotAnalysis: slotAnalysis,
                conflicts: conflicts,
                doctorAnalysis: doctorAnalysis,
                overallRecommendation: this.getOverallRecommendation(riskAssessment, slotAnalysis),
                confidence: this.calculateConfidenceScore(riskAssessment)
            };
        } catch (error) {
            console.error('Error analyzing booking:', error);
            return {
                error: error.message,
                proceed: true // Allow booking to proceed on error
            };
        }
    }

    /**
     * Analyze time slot efficiency
     */
    analyzeTimeSlot(bookingData) {
        const hour = parseInt(bookingData.time.split(':')[0]);
        const dayOfWeek = new Date(bookingData.date).getDay();
        
        const analysis = {
            timeEfficiency: this.getTimeEfficiency(hour),
            dayEfficiency: this.getDayEfficiency(dayOfWeek),
            peakHours: ['11:00', '14:00', '15:00'].includes(bookingData.time),
            recommendations: []
        };

        if (hour < 9) {
            analysis.recommendations.push('Early morning slots have higher no-show rates. Consider afternoon booking.');
        }
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            analysis.recommendations.push('Weekend appointments may have different attendance patterns.');
        }

        return analysis;
    }

    /**
     * Get time efficiency score
     */
    getTimeEfficiency(hour) {
        if ((hour >= 11 && hour <= 13) || (hour >= 14 && hour <= 16)) {
            return { score: 0.95, label: 'Optimal' };
        }
        if ((hour >= 9 && hour <= 11) || (hour >= 13 && hour <= 14)) {
            return { score: 0.85, label: 'Good' };
        }
        return { score: 0.60, label: 'Fair' };
    }

    /**
     * Get day efficiency score
     */
    getDayEfficiency(dayOfWeek) {
        const efficiency = {
            0: { score: 0.70, label: 'Sunday' },
            1: { score: 0.75, label: 'Monday' },
            2: { score: 0.85, label: 'Tuesday' },
            3: { score: 0.90, label: 'Wednesday' },
            4: { score: 0.88, label: 'Thursday' },
            5: { score: 0.80, label: 'Friday' },
            6: { score: 0.65, label: 'Saturday' }
        };
        return efficiency[dayOfWeek];
    }

    /**
     * Check for booking conflicts
     */
    checkConflicts(bookingData) {
        const existingBookings = JSON.parse(localStorage.getItem('bookingHistory') || '{"bookings": []}').bookings;
        const conflicts = {
            hasConflicts: false,
            details: [],
            suggestions: []
        };

        existingBookings.forEach(booking => {
            if (booking.date === bookingData.date && 
                booking.doctor === bookingData.doctor &&
                booking.time === bookingData.time) {
                conflicts.hasConflicts = true;
                conflicts.details.push(`Time slot already booked with ${booking.doctor}`);
            }
        });

        return conflicts;
    }

    /**
     * Analyze doctor availability and workload
     */
    analyzeDoctorAvailability(bookingData) {
        const existingBookings = JSON.parse(localStorage.getItem('bookingHistory') || '{"bookings": []}').bookings;
        
        const doctorBookings = existingBookings.filter(b => 
            b.doctor === bookingData.doctor && 
            b.date === bookingData.date
        ).length;

        return {
            doctorName: bookingData.doctor,
            totalBookingsToday: doctorBookings,
            workload: this.classifyWorkload(doctorBookings),
            recommendation: doctorBookings > 8 ? 'Doctor is busy, consider alternative' : 'Doctor availability is good'
        };
    }

    /**
     * Classify doctor workload
     */
    classifyWorkload(bookingCount) {
        if (bookingCount < 3) return 'Light';
        if (bookingCount < 6) return 'Moderate';
        if (bookingCount < 9) return 'Heavy';
        return 'Very Heavy';
    }

    /**
     * Get overall recommendation
     */
    getOverallRecommendation(riskAssessment, slotAnalysis) {
        if (riskAssessment.isHighRisk) {
            return {
                action: 'CAUTION',
                message: 'High risk detected. Consider alternative time slot.',
                suggestions: riskAssessment.recommendations
            };
        }

        if (slotAnalysis.timeEfficiency.score < 0.75 && riskAssessment.riskScore > 25) {
            return {
                action: 'SUGGEST_BETTER_SLOT',
                message: 'Better slots available for optimal booking',
                suggestions: ['Try 11:00 AM or 2:00 PM slots']
            };
        }

        return {
            action: 'PROCEED',
            message: 'Booking is optimized. Proceeding with confirmation.',
            suggestions: riskAssessment.recommendations
        };
    }

    /**
     * Calculate overall confidence score (0-100)
     * Based on data volume, model certainty, and historical patterns
     */
    calculateConfidenceScore(riskAssessment) {
        const history = JSON.parse(localStorage.getItem('bookingHistory') || '{"bookings": []}').bookings;
        const dataPoints = history.length;
        
        // Confidence formula: Data availability + Model certainty
        let confidence = 50; // Base confidence
        
        // Add points for booking history
        if (dataPoints < 10) {
            confidence += 10; // Low data = Low confidence adjustment
        } else if (dataPoints < 50) {
            confidence += 30;
        } else if (dataPoints < 100) {
            confidence += 50;
        } else {
            confidence += 70; // High data = High confidence
        }
        
        // Adjust based on risk extremity (extreme risks = less confident)
        const risk = riskAssessment.riskScore / 100;
        if (risk > 0.4 && risk < 0.6) {
            confidence -= 10; // Medium-high uncertainty zone
        }
        
        return Math.min(Math.round(confidence), 95); // Cap at 95%
    }

    /**
     * Get patient ID or generate new one
     */
    getPatientId(bookingData) {
        let patientId = localStorage.getItem('patientId');
        if (!patientId) {
            patientId = 'P' + Math.random().toString(36).substr(2, 9).toUpperCase();
            localStorage.setItem('patientId', patientId);
        }
        return patientId;
    }

    /**
     * Generate detailed report for analytics
     */
    generateReport(bookingData) {
        return {
            timestamp: new Date().toISOString(),
            booking: bookingData,
            analysis: this.analyzeBooking(bookingData),
            metrics: this.aiPredictor.getAnalytics()
        };
    }
}

// Initialize analyzer globally
const bookingAnalyzer = new BookingAnalyzer(aiPredictor);

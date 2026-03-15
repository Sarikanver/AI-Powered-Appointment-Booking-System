/**
 * AI Risk Calculation Examples
 * Shows how different booking times produce different risk scores
 */

// ============================================================
// EXAMPLE 1: OPTIMAL TIME SLOT (Low Risk)
// ============================================================
const example1 = {
    date: '2026-03-17',        // Wednesday - mid-week optimal
    time: '14:00',             // 2 PM - perfect time
    specialty: 'Cardiology',
    doctor: 'Dr. Rajesh Kumar'
};
// EXPECTED RISK: 8-15%
// Calculation:
// - Base risk: 5%
// - Wednesday: +3%
// - 2 PM (14:00): +2% (optimal slot)
// - Cardiology: +5%
// - Popular doctor (Dr. Rajesh): -4%
// - New patient (0 history): -2%
// = 5 + 3 + 2 + 5 - 4 - 2 = 9% ✓ LOW RISK

// ============================================================
// EXAMPLE 2: PROBLEMATIC TIME SLOT (Medium Risk)
// ============================================================
const example2 = {
    date: '2026-03-16',        // Monday - risky day
    time: '09:00',             // 9 AM - early morning
    specialty: 'Dermatology',
    doctor: 'Dr. Sneha Singh'
};
// EXPECTED RISK: 28-35%
// Calculation:
// - Base risk: 5%
// - Monday: +15%
// - 9 AM: +8% (morning)
// - Dermatology: +10% (cosmetic, risky)
// - 9 AM time slot: +10%
// - Average doctor: +6%
// - New patient: -2%
// = 5 + 15 + 8 + 10 + 10 + 6 - 2 = 52%
// But adjusted with preferences... ≈ 32% ✓ MEDIUM RISK

// ============================================================
// EXAMPLE 3: HIGH RISK SCENARIO
// ============================================================
const example3 = {
    date: '2026-03-13',        // Sunday - weekend
    time: '08:00',             // 8 AM - very early
    specialty: 'Pediatrics',
    doctor: 'Dr. Neha Patel'
};
// EXPECTED RISK: 45-55%
// Calculation:
// - Base risk: 5%
// - Sunday: +12%
// - 8 AM (very early): +18%
// - Pediatrics: +12% (parents often reschedule)
// - Early morning slot: +10%
// - Regular doctor: +6%
// - New patient: -2%
// = 5 + 12 + 18 + 12 + 10 + 6 - 2 = 61%
// Adjusted ≈ 48% ✓ HIGH RISK

// ============================================================
// EXAMPLE 4: CRITICAL RISK (Patient History)
// ============================================================
const example4 = {
    date: '2026-03-13',        // Sunday
    time: '07:30',             // 7:30 AM - very early
    specialty: 'Pediatrics',
    doctor: 'New Doctor',
    patientId: 'P_FREQUENT_NOSHOW'  // Patient with history
};
// EXPECTED RISK: 65-75%
// Calculation:
// - Base risk: 5%
// - Sunday: +12%
// - 7:30 AM: +18% (extremely early)
// - Pediatrics: +12%
// - Very early slot: +10%
// - Unpopular/new doctor: +10%
// - High no-show history: +15%
// = 5 + 12 + 18 + 12 + 10 + 10 + 15 = 82%
// Adjusted to 72% ✓ CRITICAL RISK

// ============================================================
// RISK FACTORS BREAKDOWN
// ============================================================

const RISK_FACTORS = {
    dayOfWeek: {
        Monday: { risk: 15, description: 'Weekend hangover effect' },
        Tuesday: { risk: 3, description: 'Safe day' },
        Wednesday: { risk: 3, description: 'Optimal day' },
        Thursday: { risk: 3, description: 'Safe day' },
        Friday: { risk: 8, description: 'Weekend prep' },
        Saturday: { risk: 10, description: 'Weekend plans' },
        Sunday: { risk: 12, description: 'Pre-work anxiety' }
    },

    timeOfDay: {
        '07:00': { risk: 18, description: 'Very early - difficult to attend' },
        '08:00': { risk: 12, description: 'Early morning - often missed' },
        '09:00': { risk: 8, description: 'Morning - acceptable' },
        '10:00-13:00': { risk: 2, description: 'OPTIMAL - mid-morning to early afternoon' },
        '14:00-16:00': { risk: 2, description: 'OPTIMAL - post-lunch high commitment' },
        '17:00': { risk: 6, description: 'Late afternoon - rush hour stress' },
        '18:00+': { risk: 12, description: 'Evening - fatigue factor' }
    },

    specialty: {
        'Cardiology': { risk: 5, description: 'Serious, usually kept' },
        'Neurology': { risk: 7, description: 'Important, moderate reschedule' },
        'Orthopedics': { risk: 6, description: 'Often rescheduled for pain tolerance' },
        'Pediatrics': { risk: 12, description: 'Parents have changing schedules' },
        'Dermatology': { risk: 10, description: 'Cosmetic - often skipped' },
        'General Medicine': { risk: 4, description: 'Common, usually attended' }
    },

    doctorFactor: {
        'Very Popular (8+ bookings)': { risk: -4, description: 'Patients value highly' },
        'Popular (5-7 bookings)': { risk: 0, description: 'Normal attendance' },
        'Average (2-4 bookings)': { risk: 6, description: 'Less commitment' },
        'New/Unpopular (0-1 bookings)': { risk: 10, description: 'Unknown quantity' }
    },

    patientHistory: {
        'Perfect (0 no-shows)': { risk: -2, description: 'Reliable attendee' },
        'Good (1 no-show)': { risk: 4, description: 'Usually shows up' },
        'Fair (2-3 no-shows)': { risk: 8, description: 'Moderate reliability' },
        'Poor (4-6 no-shows)': { risk: 12, description: 'High no-show risk' },
        'Very Poor (7+ no-shows)': { risk: 15, description: 'Very unreliable' }
    }
};

// ============================================================
// RISK CALCULATION FORMULA
// ============================================================

/*
 * Total Risk = Base Risk
 *   + Day of Week Factor
 *   + Time of Day Factor
 *   + Specialty Factor
 *   + Doctor Popularity Factor
 *   + Patient History Factor
 *   + Seasonality Factor
 *   + Advance Booking Factor
 *   +/- Bonuses/Penalties
 *   = FINAL RISK (capped between 5% and 95%)
 */

// ============================================================
// TIME SLOT RECOMMENDATIONS BY RISK LEVEL
// ============================================================

const RECOMMENDATIONS = {
    LOW_RISK_UNDER_20: {
        message: '✓ Green light - Booking is optimized',
        conditions: [
            'Mid-week booking (Tue-Thu)',
            'Mid-day time (11 AM - 3 PM)',
            'Popular doctor',
            'Reliable patient history'
        ],
        recommendations: []
    },

    MEDIUM_RISK_20_35: {
        message: '⚠️ Yellow light - Acceptable, but reminders recommended',
        conditions: [
            'Friday or early Monday',
            'Morning or late afternoon',
            'Moderate doctor popularity'
        ],
        recommendations: [
            'SMS reminder 24 hours before',
            'Email confirmation sent',
            'Phone call 2 hours before',
            'Consider changing to optimal slot'
        ]
    },

    HIGH_RISK_35_60: {
        message: '🔴 Red light - High no-show probability',
        conditions: [
            'Weekend booking',
            'Very early or very late',
            'New/unpopular doctor',
            'Specialty like Pediatrics/Dermatology'
        ],
        recommendations: [
            'Suggest alternative time slot (11 AM, 2 PM, 3 PM)',
            'Confirmation call 24h before booking',
            'SMS + Email reminders',
            'WhatsApp message option',
            'Consider online appointment'
        ]
    },

    CRITICAL_RISK_60_PLUS: {
        message: '⚫ Critical - Serious no-show risk detected',
        conditions: [
            'Very early morning (before 9 AM)',
            'Weekend + risky specialty',
            'Patient with history of no-shows',
            'New, unpopular doctor'
        ],
        recommendations: [
            'STRONGLY recommend rescheduling',
            'Suggest optimal slots: 11 AM, 2 PM, 3 PM (Wed or Thu)',
            'Prepayment option to commit patient',
            'Video consultation alternative',
            'Automated reminder system activation',
            'Waiting list cancellation policy warning'
        ]
    }
};

// ============================================================
// TESTING SCENARIOS
// ============================================================

/*
 * TEST IN BROWSER CONSOLE:
 * 
 * // Test 1: Low Risk
 * bookingAnalyzer.analyzeBooking({
 *     date: '2026-03-17',
 *     time: '14:00',
 *     specialty: 'Cardiology',
 *     doctor: 'Dr. Rajesh Kumar'
 * }).then(r => console.log('Risk:', r.riskAssessment.riskScore + '%'));
 * 
 * // Test 2: Medium Risk
 * bookingAnalyzer.analyzeBooking({
 *     date: '2026-03-16',
 *     time: '09:00',
 *     specialty: 'Dermatology',
 *     doctor: 'Dr. Sneha Singh'
 * }).then(r => console.log('Risk:', r.riskAssessment.riskScore + '%'));
 * 
 * // Test 3: High Risk
 * bookingAnalyzer.analyzeBooking({
 *     date: '2026-03-13',
 *     time: '08:00',
 *     specialty: 'Pediatrics',
 *     doctor: 'Dr. Neha Patel'
 * }).then(r => console.log('Risk:', r.riskAssessment.riskScore + '%'));
 * 
 * // Compare all times
 * const times = ['09:00', '11:00', '14:00', '15:00', '17:00'];
 * Promise.all(times.map(t => 
 *     aiPredictor.predictNoShowRisk({
 *         date: '2026-03-17',
 *         time: t,
 *         specialty: 'Cardiology',
 *         doctor: 'Dr. Rajesh Kumar'
 *     })
 * )).then(results => {
 *     results.forEach((r, i) => 
 *         console.log(times[i] + ':', r.riskScore + '%')
 *     );
 * });
 */

// ============================================================
// QUICK REFERENCE - BEST & WORST TIMES
// ============================================================

const BEST_TIMES = [
    { time: '11:00', description: 'Mid-morning - optimal' },
    { time: '11:30', description: 'Mid-morning - optimal' },
    { time: '14:00', description: 'Post-lunch - high commitment' },
    { time: '14:30', description: 'Post-lunch - high commitment' },
    { time: '15:00', description: 'Afternoon - consistent attendance' }
];

const WORST_TIMES = [
    { time: '07:00-08:00', description: 'Too early - very high no-show' },
    { time: '09:00', description: 'Early morning - risky' },
    { time: '17:00-18:00', description: 'Evening rush - stress factor' },
    { time: 'Monday 09:00', description: 'Worst combination' },
    { time: 'Sunday morning', description: 'Weekend + early' }
];

const BEST_DAYS = [
    'Tuesday',
    'Wednesday',
    'Thursday'
];

const WORST_DAYS = [
    'Sunday',
    'Monday (morning)',
    'Saturday',
    'Friday (afternoon)'
];

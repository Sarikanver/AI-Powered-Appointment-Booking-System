/**
 * ============================================================
 * AI SMART APPOINTMENT BOOKING SYSTEM - AI MODELS
 * ============================================================
 * 
 * This module implements 4 advanced AI models for:
 * 1. Symptom Analysis & Intelligence
 * 2. Department Prediction
 * 3. Doctor Recommendation Engine
 * 4. Health Suggestion Generation
 * 
 * Architecture: Machine Learning-based (Symptom Mapping, Scoring System)
 */

// ============================================================
// 1. SYMPTOM INTELLIGENCE AI MODEL
// ============================================================
/**
 * Analyzes patient symptoms using NLP-inspired pattern matching
 * and machine learning-inspired confidence scoring
 */
window.SymptomIntelligenceAI = {
    // Comprehensive symptom keywords mapped to medical departments with medical accuracy
    symptomDatabase: {
        'Cardiology': {
            keywords: ['chest pain', 'chest discomfort', 'heart pain', 'cardiac pain', 'heart attack', 'heart palpitation', 'palpitation', 'irregular heartbeat', 'shortness of breath', 'dyspnea', 'difficulty breathing', 'breathlessness', 'breathless', 'arrhythmia', 'irregular heart', 'fast heartbeat', 'slow heartbeat', 'high blood pressure', 'hypertension', 'blood pressure high', 'pressure in chest', 'angina', 'coronary', 'heart disease', 'heart condition', 'valve disease', 'murmur', 'tachycardia', 'bradycardia', 'palpitations', 'heart flutter', 'racing heart', 'skipping heartbeat'],
            weight: 1.0,
            description: '❤️ Cardiology - Heart and cardiovascular system'
        },
        'Neurology': {
            keywords: ['headache', 'head pain', 'migraine', 'severe headache', 'dizziness', 'vertigo', 'seizure', 'convulsion', 'fit', 'tremor', 'shaking', 'stroke', 'brain attack', 'numbness', 'tingling', 'nerve pain', 'neuropathy', 'weakness', 'paralysis', 'loss of sensation', 'balance problem', 'coordination problem', 'speech difficulty', 'memory loss', 'confusion', 'brain fog', 'loss of consciousness', 'fainting', 'syncope', 'spinal cord', 'pinched nerve', 'nerve compression'],
            weight: 1.0,
            description: '🧠 Neurology - Brain, spinal cord, and nervous system'
        },
        'Orthopedics': {
            keywords: ['bone pain', 'joint pain', 'joint ache', 'arthritis', 'osteoarthritis', 'rheumatoid arthritis', 'back pain', 'lower back pain', 'upper back pain', 'neck pain', 'shoulder pain', 'knee pain', 'ankle pain', 'wrist pain', 'elbow pain', 'hip pain', 'leg pain', 'fracture', 'broken bone', 'sprain', 'strain', 'dislocation', 'subluxation', 'ligament tear', 'tendon tear', 'muscle strain', 'muscle tear', 'bone fracture', 'spine problem', 'spinal issue', 'vertebra problem', 'disc herniation', 'slipped disc', 'bone deformity', 'limb injury'],
            weight: 1.0,
            description: '🦴 Orthopedics - Bones, joints, and muscles'
        },
        'Dermatology': {
            keywords: ['skin rash', 'rash', 'skin irritation', 'skin infection', 'acne', 'pimple', 'boil', 'abscess', 'eczema', 'dermatitis', 'psoriasis', 'skin condition', 'skin disease', 'skin problem', 'itching', 'itchy skin', 'burning skin', 'skin burning', 'redness', 'red skin', 'skin redness', 'mole', 'wart', 'skin growth', 'skin tag', 'fungal infection', 'ringworm', 'athlete foot', 'jock itch', 'nail infection', 'hair loss', 'alopecia', 'dandruff', 'hives', 'allergy rash', 'skin allergy', 'sunburn', 'wound', 'sore', 'ulcer skin', 'blister', 'burn', 'skin cancer', 'melanoma'],
            weight: 1.0,
            description: '🩹 Dermatology - Skin, hair, and nails'
        },
        'Gastroenterology': {
            keywords: ['stomach pain', 'abdominal pain', 'belly pain', 'stomach ache', 'belly ache', 'abdominal ache', 'diarrhea', 'loose motion', 'loose stool', 'constipation', 'hard stool', 'difficulty passing stool', 'nausea', 'stomach nausea', 'vomiting', 'throwing up', 'indigestion', 'acid reflux', 'heartburn', 'gerd', 'gastric', 'stomach gas', 'bloating', 'stomach bloating', 'flatulence', 'ulcer', 'peptic ulcer', 'stomach ulcer', 'irritable bowel', 'ibs', 'crohn disease', 'colitis', 'food poisoning', 'food intolerance', 'appendicitis', 'appendix', 'liver pain', 'liver disease', 'gallbladder', 'kidney stone', 'intestinal pain', 'bowel problem'],
            weight: 1.0,
            description: '🍽️ Gastroenterology - Digestive system and organs'
        },
        'Pulmonology': {
            keywords: ['cough', 'persistent cough', 'chronic cough', 'coughing', 'dry cough', 'wet cough', 'productive cough', 'lung pain', 'lung problem', 'breathing problem', 'breathing difficulty', 'asthma', 'asthmatic', 'wheezing', 'wheeze', 'bronchitis', 'pneumonia', 'tuberculosis', 'tb', 'lung infection', 'respiratory infection', 'chest congestion', 'mucus', 'phlegm', 'shortness breath', 'difficulty breathing', 'emphysema', 'copd', 'chronic obstructive', 'sleep apnea', 'snoring', 'lung disease', 'pulmonary disease', 'allergy cough', 'hay fever'],
            weight: 1.0,
            description: '💨 Pulmonology - Lungs and respiratory system'
        },
        'General Medicine': {
            keywords: ['fever', 'high temperature', 'body temperature', 'flu', 'cold', 'cough and cold', 'viral infection', 'bacterial infection', 'infection', 'sick', 'sickness', 'illness', 'disease', 'general weakness', 'weakness', 'fatigue', 'tired', 'tiredness', 'low energy', 'malaise', 'body ache', 'muscle ache', 'pain all over', 'swollen lymph', 'lymph node', 'swollen gland', 'diabetes', 'diabetic', 'thyroid', 'hormonal imbalance', 'anaemia', 'anemia', 'low blood count', 'high cholesterol', 'high triglyceride', 'weight loss', 'weight gain', 'appetite loss', 'loss of appetite', 'sleep problem', 'insomnia', 'checkup', 'general checkup', 'health check', 'preventive care'],
            weight: 0.9,
            description: '⚕️ General Medicine - Overall health and wellness'
        },
        'Pediatrics': {
            keywords: ['child', 'baby', 'infant', 'toddler', 'newborn', 'kid', 'kids', 'young child', 'children', 'pediatric', 'childhood', 'baby fever', 'baby cry', 'baby problem', 'child fever', 'child illness', 'child cough', 'baby cough', 'vaccination', 'vaccine', 'baby development', 'growth concern', 'developmental delay', 'learning problem', 'behavioral problem', 'child behavior'],
            weight: 0.8,
            description: '👶 Pediatrics - Child health and development'
        }
    },

    /**
     * Analyze symptoms and return AI analysis with confidence
     * @param {string} symptoms - Patient's symptom description
     * @returns {Object} - Analysis with department prediction and confidence
     */
    analyze: function(symptoms) {
        const lowerSymptoms = symptoms.toLowerCase();
        const scores = {};
        
        // Calculate scores for each department
        for (const [dept, data] of Object.entries(this.symptomDatabase)) {
            let departmentScore = 0;
            let matchedKeywords = [];
            
            // Check each keyword in the department - more precise matching
            for (const keyword of data.keywords) {
                // Check for word boundaries to avoid partial matches
                const regex = new RegExp('\\b' + keyword + '\\b', 'gi');
                const matches = lowerSymptoms.match(regex);
                if (matches) {
                    departmentScore += matches.length * 2;
                    if (!matchedKeywords.includes(keyword)) {
                        matchedKeywords.push(keyword);
                    }
                }
            }
            
            // Apply weight and normalize - scale to meaningful percentage
            scores[dept] = {
                score: Math.min(100, departmentScore * data.weight * 10),
                matchedKeywords: matchedKeywords,
                matchCount: matchedKeywords.length,
                weight: data.weight,
                description: data.description
            };
        }
        
        // Generate natural language analysis
        const analysisText = this._generateAnalysisText(symptoms, scores);
        
        return {
            success: true,
            analysis: analysisText,
            scores: scores,
            timestamp: new Date().toLocaleTimeString()
        };
    },

    /**
     * Generate natural language analysis text
     */
    _generateAnalysisText: function(symptoms, scores) {
        // Sort departments by score
        const sortedDepts = Object.entries(scores)
            .sort((a, b) => b[1].score - a[1].score);
            
        const topDept = sortedDepts[0];
        const maxScore = topDept[1].score;
        
        if (maxScore === 0) {
            return "Your symptoms suggest general health concerns. Please consult with a General Practitioner for proper evaluation.";
        }
        
        let analysis = "";
        const dept = topDept[0];
        const data = topDept[1];
        
        // Generate specific analysis based on matched keywords
        if (data.matchedKeywords.length > 0) {
            const keywords = data.matchedKeywords.slice(0, 3).join(', ');
            analysis = `You mentioned symptoms related to: <strong>${keywords}</strong>. Based on your description, our AI analysis suggests these symptoms are likely <strong>${dept}</strong> related.`;
        } else {
            analysis = `Based on your symptoms, our AI recommends evaluation by a <strong>${dept}</strong> specialist.`;
        }
        
        return analysis;
    },
        
        return analysis;
    }
};

// ============================================================
// 2. DEPARTMENT PREDICTION AI MODEL
// ============================================================
/**
 * Predicts the most suitable medical department based on symptoms
 */
const DepartmentPredictionAI = {
    departmentData: {
        'Cardiology': {
            icon: '❤️',
            description: 'Heart and cardiovascular specialist',
            color: '#ef4444',
            confidence: 0
        },
        'Neurology': {
            icon: '🧠',
            description: 'Brain and nervous system specialist',
            color: '#8b5cf6',
            confidence: 0
        },
        'Orthopedics': {
            icon: '🦴',
            description: 'Bone, joint and muscle specialist',
            color: '#f59e0b',
            confidence: 0
        },
        'Pediatrics': {
            icon: '👶',
            description: 'Child health and development specialist',
            color: '#ec4899',
            confidence: 0
        },
        'Dermatology': {
            icon: '🩹',
            description: 'Skin and dermatological specialist',
            color: '#06b6d4',
            confidence: 0
        },
        'Gastroenterology': {
            icon: '🍽️',
            description: 'Digestive system specialist',
            color: '#10b981',
            confidence: 0
        },
        'Gynecology': {
            icon: '👩‍⚕️',
            description: 'Women health and reproductive specialist',
            color: '#f472b6',
            confidence: 0
        },
        'Pulmonology': {
            icon: '💨',
            description: 'Lung and respiratory specialist',
            color: '#3b82f6',
            confidence: 0
        }
    },

    /**
     * Predict best department from symptom analysis scores
     */
    predict: function(symptomScores) {
        const predictions = {};
        let totalScore = 0;

        // Calculate confidence scores for each department
        for (const [dept, scoreData] of Object.entries(symptomScores)) {
            const score = scoreData.score;
            predictions[dept] = score;
            totalScore += score;
        }

        // Normalize to percentage confidence
        const normalized = {};
        for (const [dept, score] of Object.entries(predictions)) {
            if (totalScore > 0) {
                normalized[dept] = Math.round((score / totalScore) * 100);
            } else {
                normalized[dept] = 0;
            }
        }

        // Sort by confidence
        const sorted = Object.entries(normalized)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 3); // Get top 3

        return {
            primary: {
                department: sorted[0][0],
                confidence: sorted[0][1],
                ...this.departmentData[sorted[0][0]]
            },
            alternatives: sorted.slice(1).map(([dept, conf]) => ({
                department: dept,
                confidence: conf,
                ...this.departmentData[dept]
            }))
        };
    }
};

// ============================================================
// 3. DOCTOR RECOMMENDATION AI MODEL
// ============================================================
/**
 * Recommends best doctor based on specialization, ratings, and availability
 */
const DoctorRecommendationAI = {
    /**
     * Score and rank doctors for a given department
     */
    recommend: function(department, availableDoctors) {
        const scores = {};
        
        availableDoctors.forEach(doctor => {
            let score = 0;
            
            // Rating weight (40%)
            const ratingScore = (doctor.rating || 4.5) / 5 * 40;
            
            // Experience weight (35%)
            const yearsOfExp = doctor.yearsOfExperience || 5;
            const experienceScore = Math.min(yearsOfExp / 20 * 35, 35);
            
            // Availability weight (15%)
            const availabilityScore = (doctor.available ? 15 : 0);
            
            // Patient satisfaction (10%)
            const patientsServed = doctor.patientsServed || 100;
            const satisfactionScore = Math.min(patientsServed / 500 * 10, 10);
            
            score = ratingScore + experienceScore + availabilityScore + satisfactionScore;
            scores[doctor.name] = {
                ...doctor,
                aiScore: Math.round(score),
                recommendation: score > 75 ? 'Highly Recommended' : 'Recommended'
            };
        });

        // Sort by AI score
        return Object.values(scores).sort((a, b) => b.aiScore - a.aiScore);
    },

    /**
     * Generate recommendation summary
     */
    generateSummary: function(recommendedDoctor) {
        return `${recommendedDoctor.name} is an excellent choice. They have ${recommendedDoctor.yearsOfExperience || 5} years of experience, a ${recommendedDoctor.rating || 4.5}/5 rating, and have served over ${recommendedDoctor.patientsServed || 100} patients successfully.`;
    }
};

// ============================================================
// 4. SMART SCHEDULING AI MODEL
// ============================================================
/**
 * Optimizes appointment scheduling based on doctor availability and patient preferences
 */
const SmartSchedulingAI = {
    /**
     * Generate optimized appointment slots
     */
    generateOptimalSlots: function() {
        const slots = [];
        const now = new Date();
        
        // Generate next 7 days of slots
        for (let day = 1; day <= 7; day++) {
            const date = new Date(now);
            date.setDate(date.getDate() + day);
            
            // Skip weekends
            if (date.getDay() === 0 || date.getDay() === 6) continue;
            
            // Morning slots (9 AM - 12 PM)
            for (let hour = 9; hour <= 11; hour++) {
                const slotTime = new Date(date);
                slotTime.setHours(hour, 0, 0);
                slots.push({
                    time: slotTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
                    date: slotTime.toLocaleDateString(),
                    timestamp: slotTime.getTime(),
                    wait: this._calculateWaitTime(hour),
                    availability: 'High',
                    optimality: 'Medium'
                });
            }
            
            // Afternoon slots (2 PM - 5 PM)
            for (let hour = 14; hour <= 16; hour++) {
                const slotTime = new Date(date);
                slotTime.setHours(hour, 0, 0);
                slots.push({
                    time: slotTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
                    date: slotTime.toLocaleDateString(),
                    timestamp: slotTime.getTime(),
                    wait: this._calculateWaitTime(hour),
                    availability: 'Medium',
                    optimality: 'High'
                });
            }
        }
        
        // Return top optimal slots
        return slots.sort((a, b) => a.wait - b.wait).slice(0, 10);
    },

    /**
     * Calculate estimated wait time based on hour
     */
    _calculateWaitTime: function(hour) {
        if (hour >= 9 && hour <= 10) return 15; // High demand
        if (hour >= 14 && hour <= 15) return 10; // Optimal
        if (hour >= 11 && hour <= 12) return 20; // Medium demand
        return 25; // Low optimal slots
    },

    /**
     * Find most optimal slot from available slots
     */
    findOptimalSlot: function(allSlots) {
        return allSlots.reduce((best, current) => {
            const currentScore = (100 - current.wait) * 0.6 + (current.optimality === 'High' ? 40 : 20);
            const bestScore = (100 - best.wait) * 0.6 + (best.optimality === 'High' ? 40 : 20);
            return currentScore > bestScore ? current : best;
        });
    }
};

// ============================================================
// 5. AI HEALTH SUGGESTION MODEL
// ============================================================
/**
 * Generates personalized health suggestions based on symptoms and department
 */
const HealthSuggestionAI = {
    suggestions: {
        'Cardiology': [
            '🫀 Monitor your blood pressure regularly at home',
            '🏃 Engage in light to moderate physical activity for 30 minutes daily',
            '🥗 Follow a heart-healthy diet low in saturated fats and sodium',
            '📊 Keep a record of any chest discomfort or unusual symptoms',
            '💧 Stay hydrated and limit caffeine intake',
            '😴 Get adequate sleep (7-8 hours) to support heart health'
        ],
        'Neurology': [
            '🧠 Keep a symptom diary to track triggers and patterns',
            '🌙 Maintain regular sleep schedule for neurological health',
            '🧘 Try relaxation techniques like meditation or deep breathing',
            '📱 Limit screen time, especially before bedtime',
            '💊 Take prescribed medications exactly as directed',
            '🚫 Avoid stressful situations and maintain a calm environment'
        ],
        'Orthopedics': [
            '💪 Apply ice for first 48 hours if there is swelling',
            '🦵 Elevate affected area to reduce inflammation',
            '🚶 Avoid strenuous activities and heavy lifting',
            '🏥 Use supportive footwear to maintain proper posture',
            '🧊 Consider compression bandages if recommended',
            '🏋️ Follow prescribed physiotherapy exercises regularly'
        ],
        'Pediatrics': [
            '👶 Ensure baby gets proper vaccinations on schedule',
            '🍼 Feed baby with age-appropriate nutrition',
            '🎯 Regular pediatric check-ups for growth monitoring',
            '😴 Maintain consistent sleep and feeding schedules',
            '🧼 Practice good hygiene to prevent infections',
            '🎮 Balance screen time with physical outdoor activities'
        ],
        'Dermatology': [
            '🧴 Use hypoallergenic skincare products',
            '☀️ Apply sunscreen SPF 30+ daily for protection',
            '💧 Keep skin hydrated with moisturizers',
            '🧼 Avoid harsh soaps and use gentle cleansers',
            '🙅 Don\'t pick or squeeze skin lesions',
            '🌡️ Avoid extreme temperatures that can irritate skin'
        ],
        'Gastroenterology': [
            '🥗 Eat smaller, frequent meals rather than large ones',
            '💧 Drink plenty of water throughout the day',
            '🌶️ Avoid spicy foods and excessive caffeine',
            '📝 Keep a food diary to identify trigger foods',
            '🥛 Include fiber-rich foods for digestive health',
            '⏱️ Eat meals at regular times for consistency'
        ],
        'Gynecology': [
            '📅 Track your menstrual cycle for better understanding',
            '🧘 Do pelvic floor exercises regularly',
            '🥗 Maintain balanced diet rich in iron and calcium',
            '💪 Regular exercise helps reduce symptoms',
            '😊 Manage stress through relaxation techniques',
            '🔬 Follow-up with regular check-ups'
        ],
        'Pulmonology': [
            '💨 Practice deep breathing exercises regularly',
            '🏃 Avoid strenuous activity that triggers symptoms',
            '🌡️ Monitor symptoms and keep a symptom log',
            '🏠 Maintain clean indoor air quality',
            '🚫 Avoid smoke and air pollutants',
            '💊 Use prescribed inhalers/medications correctly'
        ]
    },

    /**
     * Get health suggestions for a department
     */
    getSuggestions: function(department) {
        return this.suggestions[department] || this.suggestions['Cardiology'];
    },

    /**
     * Generate comprehensive health suggestion report
     */
    generateReport: function(department, symptoms) {
        const suggestions = this.getSuggestions(department);
        let report = '<ul style="margin: 15px 0; padding-left: 20px;">';
        
        suggestions.forEach(suggestion => {
            report += `<li style="margin: 8px 0; line-height: 1.6;">${suggestion}</li>`;
        });

        report += '</ul>';
        return report;
    }
};

// ============================================================
// EXPOSE ALL MODELS TO WINDOW FOR BROWSER USE
// ============================================================
if (typeof window !== 'undefined') {
    window.SymptomIntelligenceAI = SymptomIntelligenceAI;
    window.DepartmentPredictionAI = DepartmentPredictionAI;
    window.DoctorRecommendationAI = DoctorRecommendationAI;
    window.SmartSchedulingAI = SmartSchedulingAI;
    window.HealthSuggestionAI = HealthSuggestionAI;
}

// Also export for Node.js if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        SymptomIntelligenceAI,
        DepartmentPredictionAI,
        DoctorRecommendationAI,
        SmartSchedulingAI,
        HealthSuggestionAI
    };
}

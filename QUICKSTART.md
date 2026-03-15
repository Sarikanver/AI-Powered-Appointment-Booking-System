# Quick Start Guide - AI Appointment Booking System

## Installation & Setup

### 1. Install Dependencies
```bash
npm install
```

This installs:
- `@supabase/supabase-js` - Database client
- `@tensorflow/tfjs` - Machine learning library (also loaded via CDN in HTML)

### 2. Start Development Server

**Option A: Using Live Server (Recommended)**
```bash
npm run dev
```

**Option B: Using HTTP Server**
```bash
npm start
http://localhost:8000
```

**Option C: Direct File Access**
- Open `sa_hospitals_login.html` in browser
- Log in to access booking system
- Navigate to appointment booking page

### 3. Access the Application

1. Open `sa_hospitals_login.html` in your browser
2. Enter login credentials (setup as needed)
3. Navigate to "AI Appointment Booking"
4. Test the booking flow

## How to Test the AI System

### Step 1: Fill Booking Form
1. Select a date (future date)
2. Select medical specialty
3. Select a doctor
4. Select time slot
5. Click "Confirm Booking"

### Step 2: AI Analysis Modal Opens
- Shows loading spinner
- Analyzes booking data
- Displays risk assessment
- Shows recommendations

### Step 3: Review AI Results
The modal displays:
- **Risk Score**: No-show probability (0-100%)
- **Risk Level**: LOW/MEDIUM/HIGH/CRITICAL
- **Time Slot Analysis**: Efficiency rating
- **Doctor Availability**: Workload status
- **Recommendations**: Suggested actions

### Step 4: Confirm or Modify
- Click "Back" to change booking details
- Click "Confirm Anyway" to proceed with current selection

## Understanding AI Predictions

### Risk Levels

**🟢 LOW (0-20%)**
- Safe to book
- Low no-show probability
- No additional action needed

**🟡 MEDIUM (20-35%)**
- Acceptable risk
- System will send reminders
- Confirmation call recommended

**🔴 HIGH (35-60%)**
- Elevated risk
- Consider alternative slots
- Confirmation call required
- May need rescheduling

**🔴 CRITICAL (60-100%)**
- Very high risk
- System recommends different slot
- Consider rescheduling
- Confirmation call essential

### What Factors Affect Risk?

1. **Day of Week**: Mondays & weekends are riskier
2. **Time of Day**: Early morning 9 AM slots have higher risk
3. **Medical Specialty**: Pediatrics and Dermatology have higher no-show rates
4. **Patient History**: Previous no-shows increase risk
5. **Seasonality**: Holiday seasons increase risk
6. **Doctor Popularity**: Unknown doctors have higher risk

## Testing Scenarios

### Scenario 1: Low-Risk Booking
- Date: Wednesday, 15:00 (3 PM)
- Specialty: Cardiology
- Doctor: Dr. Rajesh Kumar
- **Expected**: ✓ LOW RISK

### Scenario 2: Medium-Risk Booking
- Date: Monday, 09:00 (9 AM)
- Specialty: Dermatology
- Doctor: Dr. Sneha Singh
- **Expected**: ⚠️ MEDIUM RISK

### Scenario 3: High-Risk Booking
- Date: Sunday, 09:00 (9 AM)
- Specialty: Pediatrics
- Doctor: Dr. Neha Patel
- **Expected**: ⚠️ HIGH RISK

## Features to Explore

### 1. Alternative Slot Suggestions
When risk is medium/high, system suggests better time slots:
- 11:00 AM - Mid-morning optimal
- 14:00 (2 PM) - Post-lunch high commitment
- 15:00 (3 PM) - Afternoon peak

### 2. Doctor Workload Analysis
- See how many appointments doctor has
- Workload classifications: Light, Moderate, Heavy, Very Heavy
- Book when doctor is available

### 3. Confidence Score
- Shows how confident AI is in prediction
- Higher = more reliable prediction
- Based on historical data volume

### 4. Booking History
- System keeps track of all bookings
- Tracks no-show patterns
- Uses data for future predictions

## Viewing Booking History

Open browser console and run:

```javascript
// View all bookings
const history = JSON.parse(localStorage.getItem('bookingHistory'));
console.log(history.bookings);

// View AI analytics
const analytics = aiPredictor.getAnalytics();
console.log(analytics);

// View last booking
const lastBooking = JSON.parse(localStorage.getItem('lastBooking'));
console.log(lastBooking);
```

## Common Commands (Browser Console)

```javascript
// Get current AI config
console.log(AI_CONFIG);

// Check AI predictor status
console.log(aiPredictor);

// Test analysis on a booking
const test = await bookingAnalyzer.analyzeBooking({
    date: '2026-03-15',
    time: '14:00',
    specialty: 'Cardiology',
    doctor: 'Dr. Rajesh Kumar'
});
console.log(test);

// View patient analytics
const stats = aiPredictor.getAnalytics();
console.log('No-Show Rate:', stats.noShowRate + '%');

// Clear booking history (WARNING!)
localStorage.removeItem('bookingHistory');

// Debug logging
AILogger.info('Test log', { test: 'data' });
```

## Troubleshooting

### Issue: AI Modal Doesn't Open
**Solution**:
1. Check browser console for errors (Press F12)
2. Make sure all JS files are loaded:
   - ai-config.js ✓
   - ai-model.js ✓
   - booking-analyzer.js ✓
3. Verify localStorage is enabled
4. Try hard refresh: Ctrl+Shift+R or Cmd+Shift+R

### Issue: "TensorFlow not loaded"
**Solution**:
- This is normal and expected
- System falls back to statistical methods
- Booking still works perfectly

### Issue: Analysis Takes Too Long
**Solution**:
1. Check internet connection
2. Wait for TensorFlow.js CDN to load
3. Try clearing browser cache

### Issue: Bookings Not Saved
**Solution**:
1. Check if localStorage is enabled:
   ```javascript
   typeof(Storage) !== "undefined"
   ```
2. Check browser storage quota
3. Clear unnecessary data if storage is full

## Next Steps

1. **Customize Thresholds**: Edit `ai-config.js` to adjust risk thresholds
2. **Integrate Database**: Connect to backend API for real booking storage
3. **Add Email Notifications**: Implement email confirmation system
4. **Enhanced Analytics**: Build dashboard for doctor/patient analytics
5. **Mobile Optimization**: Improve mobile UI/UX

## File Structure

```
d:\AI Appointment System\
├── ai-appointment-booking.html    (Main booking UI)
├── ai-model.js                    (AI prediction engine)
├── booking-analyzer.js            (Analysis module)
├── ai-config.js                   (Configuration & logging)
├── AI_IMPLEMENTATION.md           (Detailed documentation)
├── QUICKSTART.md                  (This file)
├── ai-config-sample.js            (Configuration templates)
├── supabaseclient.js              (Database client)
├── package.json                   (Dependencies)
└── Other pages (login, about, etc)
```

## Support & More Info

- See `AI_IMPLEMENTATION.md` for detailed technical documentation
- Check `ai-config.js` for advanced configuration options
- Review `ai-model.js` for implementation details
- Check browser console (F12) for debug logs

## Tips for Best Results

✓ **DO**:
- Use optimal time slots (11 AM, 2 PM, 3 PM)
- Book on weekdays rather than weekends
- Book with established, popular doctors
- Complete booking confirmations
- Keep appointment history accurate

✗ **DON'T**:
- Book very early (9 AM) or late slots
- Book on Mondays or Sundays if possible
- Ignore high-risk warnings
- Miss confirmed appointments
- Leave bookings uncompleted

---

**Ready to test?** Start with the "Low-Risk Booking" scenario above and see how the AI handles your booking!

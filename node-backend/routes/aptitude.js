const express = require('express');
const router = express.Router();

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const QUESTIONS_FILE = path.join(__dirname, '../data/aptitude_questions.json');
const { sendEmail } = require('../services/emailService');

// Helper to get questions
const getQuestions = () => {
    try {
        if (!fs.existsSync(QUESTIONS_FILE)) return null;
        return JSON.parse(fs.readFileSync(QUESTIONS_FILE, 'utf8'));
    } catch (e) {
        console.error("Error reading aptitude questions:", e);
        return null;
    }
};

// GET /test: Serve questions WITHOUT answers
router.get('/test', (req, res) => {
    const data = getQuestions();
    if (!data) return res.status(500).json({ error: "Questions not found." });

    const questions = data.questions.map(({question_id, category, question, options}) =>
        ({question_id, category, question, options}));
    res.json({ ...data, questions });
});

// POST /submit: Validate answers
router.post('/submit', (req, res) => {
    const { answers } = req.body || {};
    if (!answers || typeof answers !== 'object' || Array.isArray(answers) ||
        Object.values(answers).some(value => typeof value !== 'string'))
        return res.status(400).json({error: 'Expected answers keyed by question ID'}); // answers: { question_id: "User Answer" }
    const data = getQuestions();

    if (!data) return res.status(500).json({ error: "Questions not found" });

    let totalQuestions = data.total_questions || data.questions.length;
    let correct = 0;
    let score = { logical: 0, quant: 0, verbal: 0 };
    let total = { logical: 0, quant: 0, verbal: 0 };

    data.questions.forEach(q => {
        const cat = q.category.toLowerCase().includes('logic') ? 'logical'
            : q.category.toLowerCase().includes('quant') ? 'quant' : 'verbal';
        total[cat]++;

        if (answers[q.question_id]) {
            // Hash user answer to compare
            const userHash = crypto.createHash('sha256').update(answers[q.question_id].trim().toLowerCase()).digest('hex');
            if (userHash === q.encrypted_correct_answer) {
                correct++;
                score[cat]++;
            }
        }
    });

    const percentage = Math.round((correct / data.total_questions) * 100);

    // Generate Report
    const report = {
        score: percentage,
        correct,
        total: totalQuestions,
        breakdown: score, // Fix: score object usage
        performance: percentage > 80 ? 'Excellent' : percentage > 50 ? 'Good' : 'Needs Improvement',
        recommendation: percentage > 70 ? 'High aptitude for Tech/Engineering roles.' : 'Focus on foundational skills.'
    };

    // Send Email Report
    if (req.body.email) {
        const emailHtml = `
            <h1>Aptitude Test Results</h1>
            <p>Hi Student,</p>
            <p>Here is your aptitude test report:</p>
            <ul>
                <li><strong>Score:</strong> ${percentage}%</li>
                <li><strong>Correct Answers:</strong> ${correct}/${totalQuestions}</li>
                <li><strong>Performance:</strong> ${report.performance}</li>
            </ul>
            <p><strong>Recommendation:</strong> ${report.recommendation}</p>
            <br>
            <p>Keep learning!</p>
            <p>Team CareerHub</p>
        `;

        // Send email asynchronously
        sendEmail(req.body.email, 'Your Aptitude Test Report', emailHtml).catch(console.error);
    }

    res.json({ success: true, report, emailRequested: Boolean(req.body.email) });
});

// Deprecated (Keep for backward compatibility if needed)
router.post('/generate-report', (req, res) => {
    res.json({ message: 'Use /submit for real scoring', status: 'success' });
});

module.exports = router;

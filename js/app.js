/* Orbit — Joe's personal learning school. Vanilla JS, no build step. */
(() => {
'use strict';

/* ---------------------------------------------------------------- plan */
const PLAN_START = '2026-11-16';
const REBASE = '2026-12-21'; // Re-plan: the AI path becomes the main lane; Google PM and business courses move to a lighter business lane.
const BREAKS = [['2026-12-21', '2027-01-03'], ['2027-12-20', '2028-01-02']];
const ROLL_LIMIT = '2029-12-31';
const POSITIONING = '2028-09-06';
const T = (en, fr) => ({ en, fr });

const PHASES = {
  1: T('Code foundations', 'Bases du code'), 2: T('Math for AI', 'Maths pour l’IA'), 3: T('Data and machine learning', 'Données et machine learning'),
  4: T('Deep learning and language models', 'Deep learning et modèles de langage'), 5: T('Build and get paid', 'Construire et être payé'),
  6: T('Train your own model', 'Entraîner votre propre modèle'), 7: T('Safety, agents and research', 'Sûreté, agents et recherche'), 8: T('Positioning', 'Positionnement'),
  b1: T('Project management', 'Gestion de projet'), b2: T('Money and deals', 'Argent et négociation'), b3: T('Grow the business', 'Faire grandir l’entreprise'), b4: T('Capital and leadership', 'Capital et leadership')
};
const LANES = { main: T('AI path', 'Parcours IA'), side: T('Business lane', 'Voie business') };

// hours = planned hours (listed + 25%). lane 'main' = AI path (22 h/week by default), lane 'side' = business lane (6 h/week).
const STEPS = [
  { n: '01', id: 'py101', lane: 'main', ph: 1, h: 99, p: 'py4e.com', t: T('Python for Everybody', 'Python for Everybody'),
    parts: [[T('Getting Started with Python', 'Débuter avec Python'), 17], [T('Python Data Structures', 'Structures de données'), 20], [T('Using Python to Access Web Data', 'Données web avec Python'), 19], [T('Using Databases with Python', 'Bases de données avec Python'), 14], [T('Capstone', 'Capstone'), 9]] },
  { n: '02', id: 'dev101', lane: 'main', ph: 1, h: 20, p: 'Pro Git', t: T('Git & GitHub + APIs, HTTP, JSON', 'Git et GitHub + API, HTTP, JSON') },
  { n: '03', id: 'math101', lane: 'main', ph: 2, h: 50, p: 'Khan Academy', t: T('Math 1: algebra, functions and logarithms', 'Maths 1 : algèbre, fonctions et logarithmes') },
  { n: '04', id: 'math102', lane: 'main', ph: 2, h: 80, p: 'MIT OCW', t: T('Math 2: linear algebra', 'Maths 2 : algèbre linéaire') },
  { n: '05', id: 'math103', lane: 'main', ph: 2, h: 75, p: 'Khan Academy', t: T('Math 3: calculus and gradients', 'Maths 3 : calcul et gradients') },
  { n: '06', id: 'stat101', lane: 'main', ph: 2, h: 60, p: 'Khan Academy', t: T('Probability & statistics for ML', 'Probabilités et statistiques pour le ML') },
  { n: '07', id: 'data101', lane: 'main', ph: 3, h: 10, p: 'Kaggle', t: T('Pandas and Data Cleaning', 'Pandas et nettoyage de données') },
  { n: '08', id: 'sql101', lane: 'main', ph: 3, h: 20, p: 'Kaggle', t: T('SQL: Intro and Advanced', 'SQL : bases et avancé') },
  { n: '09', id: 'ml101', lane: 'main', ph: 3, h: 119, p: 'Google · Stanford', t: T('Machine learning: Crash Course + CS229', 'Machine learning : Crash Course + CS229'),
    parts: [[T('Regression and loss functions', 'Régression et fonctions de perte'), 30], [T('Generalization', 'Généralisation'), 30], [T('Metrics and data', 'Métriques et données'), 25], [T('Trees, clustering, first neural net', 'Arbres, clustering, premier réseau'), 34]] },
  { n: '10', id: 'dl101', lane: 'main', ph: 4, h: 110, p: 'Karpathy', t: T('Neural networks from scratch (Zero to Hero)', 'Réseaux de neurones de zéro (Zero to Hero)') },
  { n: '10b', id: 'dl201', lane: 'main', ph: 4, h: 62.5, p: 'fast.ai', opt: true, t: T('Practical Deep Learning, Part 1 (optional)', 'Practical Deep Learning, partie 1 (optionnel)') },
  { n: '11', id: 'llm201', lane: 'main', ph: 4, h: 100, p: 'Raschka · Hugging Face', t: T('Language models: build a GPT from scratch', 'Modèles de langage : construire un GPT de zéro') },
  { n: '12', id: 'rag201', lane: 'main', ph: 4, h: 37.5, p: 'Coursera', t: T('Retrieval Augmented Generation', 'Retrieval Augmented Generation (RAG)') },
  { n: '13', id: 'studio1', lane: 'main', ph: 5, h: 129, p: T('Project', 'Projet'), proj: true, t: T('Build & convert: first paid AI client', 'Construire et convertir : premier client IA payant') },
  { n: '14', id: 'rl201', lane: 'main', ph: 6, h: 70, p: 'Hugging Face', t: T('Reinforcement learning and post-training', 'Apprentissage par renforcement et post-entraînement') },
  { n: '15', id: 'cs336', lane: 'main', ph: 6, h: 200, p: 'Stanford', t: T('CS336: language modeling from scratch', 'CS336 : modèles de langage de zéro'),
    parts: [[T('Assignment 1 · Basics', 'Devoir 1 · Bases'), 45], [T('Assignment 2 · Systems', 'Devoir 2 · Systèmes'), 45], [T('Assignment 3 · Scaling', 'Devoir 3 · Lois d’échelle'), 30], [T('Assignment 4 · Data', 'Devoir 4 · Données'), 35], [T('Assignment 5 · Alignment', 'Devoir 5 · Alignement'), 45]] },
  { n: '16', id: 'scale201', lane: 'main', ph: 6, h: 70, p: 'GPU MODE · Hugging Face', t: T('GPUs and training at scale', 'GPU et entraînement à grande échelle') },
  { n: '17', id: 'build1', lane: 'main', ph: 6, h: 100, p: T('Project', 'Projet'), proj: true, t: T('Capstone: train and ship your own chat model', 'Capstone : entraîner et lancer votre modèle de chat') },
  { n: '18', id: 'safety201', lane: 'main', ph: 7, h: 90, p: 'BlueDot · ARENA', t: T('AI safety and alignment', 'Sûreté et alignement de l’IA') },
  { n: '19', id: 'agent301', lane: 'main', ph: 7, h: 24, p: 'DeepLearning.AI', t: T('Agentic AI + ML in Production', 'IA agentique + ML en production') },
  { n: '20', id: 'studio2', lane: 'main', ph: 7, h: 64.5, p: T('Project', 'Projet'), proj: true, t: T('Capstone I: paid production AI system', 'Capstone I : système IA payé en production') },
  { n: '21', id: 'research1', lane: 'main', ph: 7, h: 120, p: T('Project', 'Projet'), proj: true, t: T('Research: reproduce a paper, publish, apply', 'Recherche : reproduire un article, publier, candidater') },
  { n: '22', id: 'visibility', lane: 'main', ph: 8, fixed: ['2028-09-06', '2028-09-30'], proj: true, t: T('Visibility: 12 pieces published', 'Visibilité : 12 contenus publiés') },
  { n: '23', id: 'opportunity', lane: 'main', ph: 8, fixed: ['2028-10-01', '2028-10-31'], proj: true, t: T('Opportunity: 5 applications', 'Opportunités : 5 candidatures') },
  { n: '24', id: 'capstone2', lane: 'main', ph: 8, fixed: ['2028-11-01', '2028-11-30'], proj: true, t: T('Capstone II: flagship project', 'Capstone II : projet phare') },
  { n: '25', id: 'consolidate', lane: 'main', ph: 8, fixed: ['2028-12-01', '2028-12-31'], proj: true, t: T('Consolidate: two-year review', 'Consolider : bilan de deux ans') },
  { n: 'B1', id: 'pm101', lane: 'side', ph: 'b1', h: 170, p: 'Coursera', t: T('Google Project Management, courses 1–6', 'Gestion de projet Google, cours 1–6'),
    parts: [[T('Course 1 · Foundations', 'Cours 1 · Fondations'), 13], [T('Course 2 · Initiation', 'Cours 2 · Lancement'), 15], [T('Course 3 · Planning', 'Cours 3 · Planification'), 23],
      [T('Course 4 · Execution', 'Cours 4 · Exécution'), 25], [T('Course 5 · Agile', 'Cours 5 · Agile'), 20], [T('Course 6 · Capstone', 'Cours 6 · Capstone'), 40]] },
  { n: 'B2', id: 'capm', lane: 'side', ph: 'b1', h: 37.5, p: 'PMI', t: T('CAPM prep and exam', 'Préparation et examen CAPM') },
  { n: 'B3', id: 'fin101', lane: 'side', ph: 'b2', h: 25, p: 'Coursera', t: T('Introduction to Financial Accounting', 'Introduction à la comptabilité financière') },
  { n: 'B4', id: 'neg101', lane: 'side', ph: 'b2', h: 17.5, p: 'Coursera', t: T('Successful Negotiation', 'Négociation réussie') },
  { n: 'B5', id: 'mkt101', lane: 'side', ph: 'b3', h: 55, p: 'Coursera', t: T('Google Digital Marketing, 3 courses', 'Marketing digital Google, 3 cours') },
  { n: 'B6', id: 'fin102', lane: 'side', ph: 'b3', h: 11, p: 'Coursera', t: T('Introduction to Corporate Finance', 'Introduction à la finance d’entreprise') },
  { n: 'B7', id: 'fin201', lane: 'side', ph: 'b3', h: 65, p: 'Coursera', t: T('Business & Financial Modeling', 'Modélisation financière') },
  { n: 'B8', id: 'vc101', lane: 'side', ph: 'b4', h: 11, p: 'Coursera', t: T('Private Equity and Venture Capital', 'Private equity et capital-risque') },
  { n: 'B9', id: 'lead101', lane: 'side', ph: 'b4', h: 35, p: 'Coursera', t: T('Leading Teams, 2 courses', 'Diriger des équipes, 2 cours') }
];

const EVENING = [
  { id: 'lhtl', s: '2026-11-16', e: '2027-01-17', t: T('Learning How to Learn', 'Apprendre comment apprendre'), url: 'https://www.coursera.org/learn/learning-how-to-learn' },
  { id: 'agent101', s: '2026-11-16', e: '2027-03-28', t: T('AI agents track · A1–A8', 'Parcours agents IA · A1–A8'), course: 'agent101' },
  { id: 'wellbeing', s: '2027-03-29', e: '2027-05-02', t: T('The Science of Well-Being', 'La science du bien-être'), url: 'https://www.coursera.org/learn/the-science-of-well-being' },
  { id: 'agentlab', s: '2027-05-03', e: '2027-06-13', t: T('AI agents lab · A9', 'Atelier agents IA · A9'), course: 'agent101' },
  { id: 'web101', s: '2027-06-14', e: '2027-08-22', t: T('Web basics: HTML, CSS, JavaScript', 'Bases du web : HTML, CSS, JavaScript'), course: 'web101' },
  { id: 'aieng201', s: '2027-08-30', e: '2027-11-07', t: T('How models are served (advanced)', 'Comment les modèles sont servis (avancé)'), course: 'aieng201' }
];

const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
// 32 h a week, built around the DJ nights: AI path 22 h, business lane 6 h, evening tracks 4 h. Saturday stays light.
const DEFAULT_SLOTS = {
  mon: [{ k: 'main', t: '15:00', m: 180 }, { k: 'side', t: '19:00', m: 90 }, { k: 'eve', t: '21:00', m: 60 }],
  tue: [{ k: 'main', t: '08:00', m: 240 }, { k: 'side', t: '13:30', m: 120 }],
  wed: [{ k: 'main', t: '15:00', m: 180 }, { k: 'eve', t: '20:00', m: 60 }],
  thu: [{ k: 'main', t: '08:00', m: 240 }, { k: 'main', t: '14:00', m: 120 }, { k: 'eve', t: '19:30', m: 60 }],
  fri: [{ k: 'main', t: '08:00', m: 180 }, { k: 'side', t: '12:00', m: 90 }],
  sat: [{ k: 'side', t: '15:00', m: 60 }, { k: 'eve', t: '16:30', m: 60 }],
  sun: [{ k: 'main', t: '14:30', m: 180 }]
};
const SETTINGS_V = 2;
const KINDS = ['main', 'side', 'eve'];
const REVIEW_STEPS = [1, 3, 7, 21, 60];
const IN_CLAUDE = !!(window.claude && typeof window.claude.use === 'function');
const REDUCED = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)').matches : false;
const PASS = 0.8, PASS_FINAL = 0.85; // topic and chapter exams 80%, course finals 85%, practical work 80%
const passMark = kind => (kind === 'final' ? PASS_FINAL : PASS);

/* ---------------------------------------------------------------- strings */
const S = {
  en: {
    nav_today: 'Dashboard', nav_university: 'My University', nav_roadmap: 'AI Master Pathway', nav_courses: 'Courses', nav_concepts: 'AI Concept Map', nav_lab: 'AI Laboratory', nav_exams: 'Exercises & Exams', nav_projects: 'Projects', nav_review: 'Revision Centre', nav_tutor: 'AI Tutor', nav_record: 'Academic Record', nav_certificates: 'Certificates', nav_schedule: 'Schedule', nav_prefs: 'Settings', nav_g1: 'Study', nav_g2: 'Practise', nav_g3: 'My record', tab_home: 'Home', tab_path: 'Pathway', tab_lab: 'Lab', tab_exams: 'Exams', tab_menu: 'Menu',
    tab_today: 'Today', tab_roadmap: 'Roadmap', tab_courses: 'Courses', tab_review: 'Review', tab_progress: 'Progress',
    synced: 'Synced', saving: 'Saving…', local: 'This device only', waiting: 'Connecting…', offline: 'Offline · saved here', syncerr: 'Sync failed',
    on_track: 'On track', behind: 'Behind', ahead: 'Ahead', days: 'days', day: 'day',
    you: 'You', plan: 'Plan', step: 'Step', now_step: 'AI path', side_now: 'Business lane', based_on_logs: 'Your lamp moves with the study time you log.',
    continue_lesson: 'Start lesson', next_lesson: 'Next lesson', all_done_avail: 'You have finished every lesson written so far. Study with the real course, log your time, or review.',
    evening_now: 'Evening slot', today_slots: 'Your slots today', no_slots: 'No study planned today. Rest.', on_break: 'Holiday break. Studying resumes on',
    log_time: 'Log study time', start_timer: 'Start a study session', stop_timer: 'Stop and log', timer_running: 'Session running',
    main: 'AI path', side: 'Business', eve: 'Evening', reviews_due: 'questions to review', review_now: 'Review now', streak: 'Study streak',
    sunday_title: 'Sunday review, 1 PM', sunday_open: 'Open the weekly review', coming_up: 'Coming up', apply_aid: 'Apply for Coursera Financial Aid by',
    starts: 'starts', expected_finish: 'Expected finish', planned: 'Planned', logged: 'Logged', hours: 'h', of: 'of',
    roadmap_lead: 'One full turn is the whole path. The lamp is you.',
    include_opt: 'Include optional step 10b (fast.ai)', evening_items: 'Evening tracks', finish_ok: 'The AI path is projected to finish before the positioning steps start on 6 Sep 2028.',
    finish_late: 'At your current hours, the AI path ends after 6 Sep 2028, when the positioning steps start. Add hours or skip step 10b.',
    courses_lead: 'Pass each module exam with 80% and the next module opens.',
    main_courses: 'AI path', side_courses: 'Business lane', tracks: 'Evening tracks', lessons: 'lessons', modules: 'modules', being_written: 'Lessons on the way',
    real_course: 'Real course', certificate: 'Certificate', open_real: 'Open the real course', honour: 'Orbit never gives answers to graded Coursera, PMI or Claude Academy work. It teaches the method on parallel examples.',
    module_exam: 'Module exam', final_exam: 'Final exam', locked: 'Locked', pass_prev: 'Pass the previous module exam to unlock.', best: 'Best', passed: 'Passed',
    take_exam: 'Take the exam', retake: 'Retake', not_written: 'Coming soon', pairs: 'Pairs with',
    hook: 'The situation', core: 'Core idea', analogy: 'Think of it like this', example: 'Worked example', practice: 'Practice', quiz: 'Quiz',
    easy: 'Easy', medium: 'Medium', hard: 'Hard', show_answer: 'Show the answer', got_it: 'I had it', missed_it: 'I missed it', your_answer: 'Your answer (optional)',
    correct: 'Correct.', incorrect: 'Not quite.', finish_lesson: 'Finish lesson', answer_all: 'Answer every quiz question to finish.', lesson_done: 'Lesson finished',
    score: 'Score', back_course: 'Back to the course', minutes: 'min',
    exam_intro: 'questions. You pass with 80%. Corrections come at the end.', time_limit: 'Time limit', start_exam: 'Start the exam', next_q: 'Next question', prev_q: 'Previous',
    submit_exam: 'Submit the exam', exam_pass: 'Passed. The next module is unlocked.', exam_fail: 'Not yet. Redo these lessons, then retake:', review_answers: 'Your answers',
    review_title: 'Review', review_lead: 'Questions come back after 1, 3, 7, 21 and 60 days. A miss sends a question back to day 1.',
    nothing_due: 'Nothing to review today. Finish a lesson to add its questions.', check: 'Check', next: 'Next', review_done: 'Review finished for today',
    progress_title: 'Progress', this_week: 'This week', total_logged: 'Total logged', lessons_done: 'Lessons done', exams_passed: 'Exams passed',
    weekly_hours: 'Hours per week', recent_logs: 'Recent study logs', delete: 'Delete', no_logs: 'No study logged yet.',
    weekly_title: 'Sunday review', week_of: 'Week of', w_finished: 'What did I finish this week?', w_slipped: 'What slipped, and why?', w_focus: 'Main focus for next week',
    w_pitch: 'I pitched one business this week', w_bzwtp: 'I logged my BZWTP project hours', w_slots: 'I checked next week’s study slots', save_review: 'Save this review', saved: 'Saved',
    past_reviews: 'Past reviews', certs: 'Certificates', cert_locked: 'Pass this course’s final exam to unlock its Orbit certificate.',
    download_png: 'Download as PNG', cert_note: 'Unofficial. Issued by Orbit, a personal study app, not by Google, Coursera, PMI or any school.',
    settings: 'Settings', language: 'Language', your_name: 'Name on certificates', study_hours: 'Your study hours',
    study_hours_lead: 'Set the slots you will really keep. AI-path time moves the AI path, business time moves the business lane, and evening time runs the tracks.',
    add_slot: 'Add a slot', save_hours: 'Save my study hours', reset_hours: 'Use the roadmap’s hours', per_week: 'per week', start_date: 'Day 1',
    data: 'Your data', export: 'Download a backup (JSON)', sync_note_ok: 'Progress syncs through your Claude account between your phone and laptop.',
    sync_note_local: 'Sync is not available in this view, so progress is saved on this device only.', kind: 'Type', time: 'Start', length: 'Minutes',
    log_title: 'Log study time', date: 'Date', what: 'What did you study?', save_log: 'Save', cancel: 'Cancel', logged_ok: 'Logged',
    rest: 'Rest', main_short: 'AI path', side_short: 'business', eve_short: 'evening', week: 'week', done: 'Done', lesson: 'Lesson', of_total: 'of',
    open: 'Open', module: 'Module', course: 'Course', fr_missing: 'French version coming soon.', cert_ready: 'View certificate',
    status_line_start: 'Starts on 4 January 2027', hours_logged_step: 'logged in this step', current_part: 'Probably on',
    download_failed: 'The download was not saved.', downloads_off: 'Downloads are not available in this view. Take a screenshot instead.',
    passed_on: 'Passed on', unlock_final: 'Pass every module exam to unlock the final exam.', apply_by: 'apply by', apply_aid_now: 'Apply for Coursera Financial Aid now, it can take 15 days',
    concepts_title: 'AI concept map', concepts_lead: '64 ideas behind modern AI, drawn as 64 real stars. A star lights up when you pass its lesson quiz or module exam with 80%.',
    concepts_open: 'Open the concept map', concepts_lit: 'stars lit', st_lit: 'Lit', st_started: 'Started', st_ready: 'Ready', st_later: 'Later',
    replan_title: 'Your new plan', replan_body: 'The AI path is now your main path, 22 h a week. Google Project Management and the business courses take 6 h, and evening tracks 4 h. It starts on 4 January 2027, after your break.', replan_ok: 'Got it', open_settings: 'Open Settings', both_lanes: 'Both lanes', lane: 'Lane'
  },
  fr: {
    nav_today: 'Tableau de bord', nav_university: 'Mon université', nav_roadmap: 'Parcours maître IA', nav_courses: 'Cours', nav_concepts: 'Carte des concepts IA', nav_lab: 'Laboratoire IA', nav_exams: 'Exercices et examens', nav_projects: 'Projets', nav_review: 'Centre de révision', nav_tutor: 'Tuteur IA', nav_record: 'Dossier académique', nav_certificates: 'Certificats', nav_schedule: 'Emploi du temps', nav_prefs: 'Réglages', nav_g1: 'Étudier', nav_g2: 'S’entraîner', nav_g3: 'Mon dossier', tab_home: 'Accueil', tab_path: 'Parcours', tab_lab: 'Labo', tab_exams: 'Examens', tab_menu: 'Menu',
    tab_today: 'Aujourd’hui', tab_roadmap: 'Parcours', tab_courses: 'Cours', tab_review: 'Révision', tab_progress: 'Progrès',
    synced: 'Synchronisé', saving: 'Enregistrement…', local: 'Cet appareil seulement', waiting: 'Connexion…', offline: 'Hors ligne · gardé ici', syncerr: 'Échec de synchro',
    on_track: 'Dans les temps', behind: 'En retard', ahead: 'En avance', days: 'jours', day: 'jour',
    you: 'Vous', plan: 'Plan', step: 'Étape', now_step: 'Parcours IA', side_now: 'Voie business', based_on_logs: 'Votre lampe avance avec le temps d’étude que vous enregistrez.',
    continue_lesson: 'Commencer la leçon', next_lesson: 'Prochaine leçon', all_done_avail: 'Vous avez fini toutes les leçons déjà écrites. Étudiez avec le vrai cours, enregistrez votre temps, ou révisez.',
    evening_now: 'Créneau du soir', today_slots: 'Vos créneaux aujourd’hui', no_slots: 'Pas d’étude prévue aujourd’hui. Repos.', on_break: 'Pause des fêtes. Reprise le',
    log_time: 'Enregistrer du temps', start_timer: 'Lancer une séance', stop_timer: 'Arrêter et enregistrer', timer_running: 'Séance en cours',
    main: 'Parcours IA', side: 'Business', eve: 'Soir', reviews_due: 'questions à réviser', review_now: 'Réviser', streak: 'Série d’étude',
    sunday_title: 'Bilan du dimanche, 13 h', sunday_open: 'Ouvrir le bilan de la semaine', coming_up: 'À venir', apply_aid: 'Demander l’aide financière Coursera avant le',
    starts: 'commence', expected_finish: 'Fin prévue', planned: 'Prévu', logged: 'Enregistré', hours: 'h', of: 'sur',
    roadmap_lead: 'Un tour complet, c’est tout le parcours. La lampe, c’est vous.',
    include_opt: 'Inclure l’étape optionnelle 10b (fast.ai)', evening_items: 'Parcours du soir', finish_ok: 'Le parcours IA devrait finir avant le début des étapes de positionnement, le 6 sept. 2028.',
    finish_late: 'Avec vos heures actuelles, le parcours IA finit après le 6 sept. 2028, début des étapes de positionnement. Ajoutez des heures ou sautez l’étape 10b.',
    courses_lead: 'Réussissez l’examen d’un module à 80 % et le module suivant s’ouvre.',
    main_courses: 'Parcours IA', side_courses: 'Voie business', tracks: 'Parcours du soir', lessons: 'leçons', modules: 'modules', being_written: 'Leçons en préparation',
    real_course: 'Vrai cours', certificate: 'Certificat', open_real: 'Ouvrir le vrai cours', honour: 'Orbit ne donne jamais les réponses aux évaluations notées de Coursera, du PMI ou de Claude Academy. Il enseigne la méthode sur des exemples parallèles.',
    module_exam: 'Examen du module', final_exam: 'Examen final', locked: 'Verrouillé', pass_prev: 'Réussissez l’examen du module précédent pour débloquer.', best: 'Meilleur', passed: 'Réussi',
    take_exam: 'Passer l’examen', retake: 'Repasser', not_written: 'Bientôt', pairs: 'Avec',
    hook: 'La situation', core: 'L’idée clé', analogy: 'Pensez-y comme ceci', example: 'Exemple guidé', practice: 'Entraînement', quiz: 'Quiz',
    easy: 'Facile', medium: 'Moyen', hard: 'Difficile', show_answer: 'Voir la réponse', got_it: 'Je l’avais', missed_it: 'Je l’ai raté', your_answer: 'Votre réponse (facultatif)',
    correct: 'Correct.', incorrect: 'Pas tout à fait.', finish_lesson: 'Terminer la leçon', answer_all: 'Répondez à toutes les questions du quiz pour terminer.', lesson_done: 'Leçon terminée',
    score: 'Score', back_course: 'Retour au cours', minutes: 'min',
    exam_intro: 'questions. Vous réussissez à 80 %. La correction vient à la fin.', time_limit: 'Temps limite', start_exam: 'Commencer l’examen', next_q: 'Question suivante', prev_q: 'Précédente',
    submit_exam: 'Rendre l’examen', exam_pass: 'Réussi. Le module suivant est débloqué.', exam_fail: 'Pas encore. Refaites ces leçons, puis repassez :', review_answers: 'Vos réponses',
    review_title: 'Révision', review_lead: 'Les questions reviennent après 1, 3, 7, 21 et 60 jours. Une erreur renvoie la question au jour 1.',
    nothing_due: 'Rien à réviser aujourd’hui. Terminez une leçon pour ajouter ses questions.', check: 'Vérifier', next: 'Suivant', review_done: 'Révision du jour terminée',
    progress_title: 'Progrès', this_week: 'Cette semaine', total_logged: 'Total enregistré', lessons_done: 'Leçons faites', exams_passed: 'Examens réussis',
    weekly_hours: 'Heures par semaine', recent_logs: 'Derniers enregistrements', delete: 'Supprimer', no_logs: 'Aucun temps enregistré.',
    weekly_title: 'Bilan du dimanche', week_of: 'Semaine du', w_finished: 'Qu’ai-je terminé cette semaine ?', w_slipped: 'Qu’est-ce qui a glissé, et pourquoi ?', w_focus: 'Priorité de la semaine prochaine',
    w_pitch: 'J’ai démarché une entreprise cette semaine', w_bzwtp: 'J’ai enregistré mes heures de projet BZWTP', w_slots: 'J’ai vérifié mes créneaux de la semaine prochaine', save_review: 'Enregistrer ce bilan', saved: 'Enregistré',
    past_reviews: 'Bilans précédents', certs: 'Certificats', cert_locked: 'Réussissez l’examen final de ce cours pour débloquer son certificat Orbit.',
    download_png: 'Télécharger en PNG', cert_note: 'Non officiel. Délivré par Orbit, une application d’étude personnelle, et non par Google, Coursera, le PMI ou une école.',
    settings: 'Réglages', language: 'Langue', your_name: 'Nom sur les certificats', study_hours: 'Vos heures d’étude',
    study_hours_lead: 'Indiquez les créneaux que vous tiendrez vraiment. Le temps du parcours IA fait avancer le parcours IA, le temps business la voie business, et le temps du soir les parcours du soir.',
    add_slot: 'Ajouter un créneau', save_hours: 'Enregistrer mes heures', reset_hours: 'Reprendre les heures du parcours', per_week: 'par semaine', start_date: 'Jour 1',
    data: 'Vos données', export: 'Télécharger une sauvegarde (JSON)', sync_note_ok: 'Vos progrès se synchronisent via votre compte Claude entre téléphone et ordinateur.',
    sync_note_local: 'La synchronisation n’est pas disponible ici : vos progrès sont gardés sur cet appareil seulement.', kind: 'Type', time: 'Début', length: 'Minutes',
    log_title: 'Enregistrer du temps', date: 'Date', what: 'Qu’avez-vous étudié ?', save_log: 'Enregistrer', cancel: 'Annuler', logged_ok: 'Enregistré',
    rest: 'Repos', main_short: 'parcours IA', side_short: 'business', eve_short: 'soir', week: 'semaine', done: 'Fait', lesson: 'Leçon', of_total: 'sur',
    open: 'Ouvrir', module: 'Module', course: 'Cours', fr_missing: 'Version française bientôt disponible.', cert_ready: 'Voir le certificat',
    status_line_start: 'Commence le 4 janvier 2027', hours_logged_step: 'enregistrées dans cette étape', current_part: 'Sans doute sur',
    download_failed: 'Le téléchargement n’a pas été enregistré.', downloads_off: 'Les téléchargements ne sont pas disponibles ici. Faites une capture d’écran.',
    passed_on: 'Réussi le', unlock_final: 'Réussissez tous les examens de module pour débloquer l’examen final.', apply_by: 'demander avant le', apply_aid_now: 'Demandez l’aide financière Coursera maintenant, cela peut prendre 15 jours',
    concepts_title: 'Carte des concepts IA', concepts_lead: 'Les 64 idées derrière l’IA moderne, dessinées comme 64 vraies étoiles. Une étoile s’allume quand vous réussissez le quiz de sa leçon ou l’examen du module à 80 %.',
    concepts_open: 'Ouvrir la carte des concepts', concepts_lit: 'étoiles allumées', st_lit: 'Allumée', st_started: 'Commencée', st_ready: 'Prête', st_later: 'Plus tard',
    replan_title: 'Votre nouveau plan', replan_body: 'Le parcours IA devient votre parcours principal, 22 h par semaine. La gestion de projet Google et les cours business prennent 6 h, les parcours du soir 4 h. Il commence le 4 janvier 2027, après votre pause.', replan_ok: 'Compris', open_settings: 'Ouvrir les Réglages', both_lanes: 'Les deux voies', lane: 'Voie'
  }
};

/* ---------------------------------------------------------------- utils */
const $ = (s, el = document) => el.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lang = () => (state.settings.lang === 'fr' ? 'fr' : 'en');
const t = k => (S[lang()][k] ?? S.en[k] ?? k);
const L = o => (o == null ? '' : typeof o === 'string' ? o : (o[lang()] || o.en || ''));
const hasFr = o => !o || typeof o === 'string' || !!o.fr;
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ymd(d); };
const today = () => ymd(new Date());
const dow = s => DAYS[(pd(s).getDay() + 6) % 7];
const mondayOf = s => addDays(s, -((pd(s).getDay() + 6) % 7));
const diffDays = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
const inBreak = s => BREAKS.some(([a, b]) => s >= a && s <= b) || (state.settings.pauses || []).some(([a, b]) => s >= a && s <= (b || '9999'));
const fmtDate = (s, withYear = true) => s ? pd(s).toLocaleDateString(lang() === 'fr' ? 'fr-FR' : 'en-GB', withYear ? { day: 'numeric', month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' }) : '—';
const fmtH = h => (Math.round(h * 10) / 10).toLocaleString(lang() === 'fr' ? 'fr-FR' : 'en-GB');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clone = o => JSON.parse(JSON.stringify(o));
const stable = o => JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v)) ? Object.keys(v).sort().reduce((a, x) => (a[x] = v[x], a), {}) : v);
const fmtClock = (hm) => { const [h, m] = hm.split(':').map(Number); if (lang() === 'fr') return `${h} h ${String(m).padStart(2, '0')}`; const ap = h >= 12 ? 'PM' : 'AM'; return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${ap}`; };
const addMin = (hm, min) => { const [h, m] = hm.split(':').map(Number); const tt = h * 60 + m + min; return `${String(Math.floor(tt / 60) % 24).padStart(2, '0')}:${String(tt % 60).padStart(2, '0')}`; };
const SUPS = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−', '⁼': '=', '⁽': '(', '⁾': ')', 'ⁿ': 'n', 'ⁱ': 'i', 'ᵐ': 'm', 'ᵗ': 't', 'ˣ': 'x', 'ʸ': 'y', 'ᶻ': 'z', 'ʲ': 'j', 'ᵀ': 'T', 'ᵏ': 'k' };
const SUBS = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', '₊': '+', '₋': '−', '₌': '=', '₍': '(', '₎': ')', 'ₙ': 'n', 'ᵢ': 'i', 'ⱼ': 'j', 'ₘ': 'm', 'ₖ': 'k', 'ₜ': 't' };
const reS = new RegExp(`[${Object.keys(SUPS).join('')}]+`, 'g'), reB = new RegExp(`[${Object.keys(SUBS).join('')}]+`, 'g');
// Unicode superscripts are missing from most fonts: draw them as real <sup>/<sub> so every formula looks the same.
const ms = h => h.replace(reS, m => `<sup>${[...m].map(c => SUPS[c]).join('')}</sup>`).replace(reB, m => `<sub>${[...m].map(c => SUBS[c]).join('')}</sub>`);
window.OrbitMath = ms;
const tx = o => ms(esc(L(o)));
const LX = (en, fr) => (lang() === 'fr' ? fr : en);
const loc = () => (lang() === 'fr' ? 'fr-FR' : 'en-GB');
const fmtLong = (d, opt = { day: 'numeric', month: 'long' }) => pd(d).toLocaleDateString(loc(), opt);
const fmtDur = m => { const h = Math.floor(m / 60), r = m % 60; return h ? `${h} h${r ? ` ${String(r).padStart(2, '0')}` : ''}` : `${r} min`; };
const nodot = (o, j = ', ') => tx(o).replace(/ · /g, j);
const metaLine = parts => `<p class="meta">${parts.filter(Boolean).map(x => `<span>${x}</span>`).join('')}</p>`;
// one lamp on the lake per finished lesson (bonus certificates have their own list)
const realLessons = () => Object.entries(state.progress.lessons).filter(([k, v]) => v && !v.off && !v.bonus && !k.startsWith('free11-'));
const lampCount = () => realLessons().length;
// matrices in text: ⟦2 1; 0 3⟧ has two rows, ⟦3; 4⟧ is a column vector
const mx = h => h.replace(/⟦([^⟧]+)⟧/g, (_, b) => { const r = b.split(';').map(x => x.trim().split(/\s+/)); return `<span class="mx" role="img" aria-label="${LX('matrix with rows', 'matrice de lignes')} ${r.map(x => x.join(' ')).join('; ')}" style="grid-template-columns:repeat(${Math.max(...r.map(x => x.length))},auto)">${r.flat().map(v => `<i>${ms(v)}</i>`).join('')}</span>`; });
const inline = s => mx(inline0(s)), inline0 = s => s.split(/(`[^`]+`)/).map(p => /^`[^`]+`$/.test(p) ? `<code>${esc(p.slice(1, -1))}</code>` : `\u0001${esc(p)}`).join('').split(/(<code>.*?<\/code>)/).map(p => p.startsWith('<code>') ? p : p.replace(/\u0001/g, '')).join('\u0002').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(?!\s)([^*]+?)\*/g, '<em>$1</em>').split(/(<code>.*?<\/code>)/).map(p => p.startsWith('<code>') ? p : ms(nb(p))).join('').replace(/\u0002/g, '');
// French spacing: no line may begin with : ; ? ! % or », and 10 000 stays on one line
const nb = s => (lang() === 'fr' ? s.replace(/ ([:;?!%»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0') : s);
// answer options: only `code` is formatted, so a formula such as 2*3*4 stays as written
const txc = o => mx(txc0(o)), txc0 = o => String(L(o) ?? '').split(/(`[^`]+`)/).map(p => /^`[^`]+`$/.test(p) ? `<code>${esc(p.slice(1, -1))}</code>` : ms(nb(esc(p)))).join('');
function md(src) {
  const text = L(src);
  if (!text) return '';
  return text.split(/(```[\s\S]*?```)/).flatMap(part => /^```/.test(part) ? [part] : part.replace(/^(?!- |\d+\. |\||\s)(.+)\n(?=- |\d+\. |\|)/gm, '$1\n\n').replace(/^((?:- |\d+\. ).*)\n(?!- |\d+\. |\s|\|)/gm, '$1\n\n').split(/\n{2,}/)).filter(b => b.trim()).map(block => {
    if (/^```out/.test(block)) return `<pre class="code out" tabindex="0" aria-label="${lang() === 'fr' ? 'Résultat' : 'Output'}"><code>${esc(block.replace(/^```out\n?/, '').replace(/\n?```\s*$/, ''))}</code></pre>`;
    if (/^```term/.test(block)) return `<pre class="code term" tabindex="0" aria-label="Terminal"><code>${esc(block.replace(/^```term\n?/, '').replace(/\n?```\s*$/, '')).replace(/^\$ .*$/gm, '<b>$&</b>')}</code></pre>`;
    if (/^```/.test(block) && /```$/.test(block.trim())) return `<pre class="code" tabindex="0"><code>${esc(block.replace(/^```\w*\n?/, '').replace(/\n?```\s*$/, ''))}</code></pre>`;
    const lines = block.split('\n');
    if (lines.every(l => /^- /.test(l))) return `<ul>${lines.map(l => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>`;
    if (/^\d+\. /.test(lines[0]) && lines.every(l => /^\d+\. /.test(l) || /^\s+- /.test(l)) && lines.some(l => /^\s+- /.test(l))) {
      const items = []; lines.forEach(l => { if (/^\d+\. /.test(l)) items.push({ t: l.replace(/^\d+\. /, ''), sub: [] }); else items[items.length - 1].sub.push(l.replace(/^\s+- /, '')); });
      return `<ol>${items.map(it => `<li>${inline(it.t)}${it.sub.length ? `<ul>${it.sub.map(x => `<li>${inline(x)}</li>`).join('')}</ul>` : ''}</li>`).join('')}</ol>`;
    }
    if (lines.every(l => /^\d+\. /.test(l))) return `<ol${parseInt(lines[0], 10) > 1 ? ` start="${parseInt(lines[0], 10)}"` : ''}>${lines.map(l => `<li>${inline(l.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`;
    if (lines.length > 1 && lines.every(l => /^\|.*\|$/.test(l.trim()))) {
      const rows = lines.filter(l => !/^\|[\s:|-]+\|$/.test(l.trim())).map(l => l.trim().slice(1, -1).split('|').map(c => c.trim()));
      return `<div class="tbl"><table><thead><tr>${rows[0].map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    }
    return `<p>${lines.map(inline).join('<br>')}</p>`;
  }).join('');
}
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2600); }
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } },
  del(k) { try { localStorage.removeItem(k); } catch { /* storage unavailable */ } }
};

/* ---------------------------------------------------------------- state */
const blank = () => ({
  settings: { v: SETTINGS_V, lang: 'en', name: 'Joe Ryan Nibigira', start: PLAN_START, optional: false, saver: false, theme: 'night', slots: clone(DEFAULT_SLOTS), replanSeen: false, updatedAt: 0 },
  progress: { v: 1, lessons: {}, exams: {}, weekly: {}, teach: {}, updatedAt: 0 },
  activity: { v: 1, logs: {}, reviews: {}, days: {}, mistakes: {}, updatedAt: 0 },
  // work: exam history, tasks, projects, skill estimates. labs: saved experiments.
  work: { v: 1, attempts: {}, tasks: {}, projects: {}, skill: {}, open: {}, ext: {}, updatedAt: 0 },
  labs: { v: 1, items: {}, updatedAt: 0 }
});
const DOCS = ['settings', 'progress', 'activity', 'work', 'labs'];
let state = blank();
const cached = store.get('orbit-state');
if (cached && cached.settings) { const b = blank(); state = Object.fromEntries(DOCS.map(n => [n, { ...b[n], ...cached[n] }])); }
// v1 -> v2: the re-plan moves to 32 h a week across three kinds of slot (AI path, business lane, evening).
function migrateSettings(s) {
  if (!s || (s.v || 1) >= SETTINGS_V) return false;
  s.slots = clone(DEFAULT_SLOTS); s.v = SETTINGS_V; s.replanSeen = false; s.updatedAt = Date.now();
  return true;
}
if (migrateSettings(state.settings)) store.set('orbit-state', state);

const newest = (a, b) => { const o = { ...(a || {}) }; for (const [k, v] of Object.entries(b || {})) { const x = o[k]; o[k] = !x || (v?.at || 0) > (x.at || 0) ? v : x; } return o; };
const merge = {
  work(a, b) {
    const out = { v: 1, updatedAt: Math.max(a.updatedAt || 0, b.updatedAt || 0) };
    for (const k of ['attempts', 'projects', 'skill', 'open', 'ext']) out[k] = newest(a[k], b[k]);
    out.tasks = { ...(a.tasks || {}) };
    for (const [k, v] of Object.entries(b.tasks || {})) { const x = out.tasks[k]; if (!x) { out.tasks[k] = v; continue; } const l = (v.at || 0) > (x.at || 0) ? v : x; out.tasks[k] = { ...l, best: Math.max(x.best || 0, v.best || 0), n: Math.max(x.n || 0, v.n || 0), passedAt: [x.passedAt, v.passedAt].filter(Boolean).sort()[0] || null }; }
    return out;
  },
  labs(a, b) { return { v: 1, items: newest(a.items, b.items), updatedAt: Math.max(a.updatedAt || 0, b.updatedAt || 0) }; },
  settings(a, b) { return (b?.updatedAt || 0) > (a?.updatedAt || 0) ? b : a; },
  progress(a, b) {
    const out = { v: 1, lessons: { ...a.lessons }, exams: { ...a.exams }, weekly: { ...a.weekly }, updatedAt: Math.max(a.updatedAt || 0, b.updatedAt || 0) };
    for (const [k, v] of Object.entries(b.lessons || {})) { const x = out.lessons[k]; out.lessons[k] = !x ? v : (v.bonus || v.off || x.bonus || x.off) ? ((v.at || 0) > (x.at || 0) ? v : x) : { at: Math.min(x.at, v.at), score: Math.max(x.score ?? 0, v.score ?? 0) }; }
    for (const [k, v] of Object.entries(b.exams || {})) {
      const x = out.exams[k];
      if (!x) { out.exams[k] = v; continue; }
      const later = (v.lastAt || 0) > (x.lastAt || 0) ? v : x;
      out.exams[k] = { best: Math.max(x.best || 0, v.best || 0), attempts: Math.max(x.attempts || 0, v.attempts || 0), last: later.last, lastAt: later.lastAt,
        passedAt: [x.passedAt, v.passedAt].filter(Boolean).sort()[0] || null };
    }
    for (const [k, v] of Object.entries(b.weekly || {})) { const x = out.weekly[k]; out.weekly[k] = !x || (v.savedAt || 0) > (x.savedAt || 0) ? v : x; }
    out.teach = { ...(a.teach || {}) };
    for (const [k, v] of Object.entries(b.teach || {})) { const x = out.teach[k]; out.teach[k] = !x || (v.at || 0) > (x.at || 0) ? v : x; }
    return out;
  },
  activity(a, b) {
    const out = { v: 1, logs: { ...a.logs }, reviews: { ...a.reviews }, days: { ...a.days }, updatedAt: Math.max(a.updatedAt || 0, b.updatedAt || 0) };
    for (const [k, v] of Object.entries(b.logs || {})) { const x = out.logs[k]; out.logs[k] = !x ? v : (v.del || x.del) ? { ...x, ...v, del: true } : x; }
    for (const [k, v] of Object.entries(b.reviews || {})) { const x = out.reviews[k]; out.reviews[k] = !x || (v.at || 0) > (x.at || 0) ? v : x; }
    for (const [k, v] of Object.entries(b.days || {})) { const x = out.days[k] || {}; out.days[k] = { l: Math.max(x.l || 0, v.l || 0), r: Math.max(x.r || 0, v.r || 0) }; }
    out.mistakes = { ...(a.mistakes || {}) };
    for (const [k, v] of Object.entries(b.mistakes || {})) { const x = out.mistakes[k]; out.mistakes[k] = !x || (v.at || 0) > (x.at || 0) ? v : x; }
    return out;
  }
};

/* ---------------------------------------------------------------- sync */
const sync = { db: null, uid: null, refs: {}, mode: 'wait', timers: {}, writing: {}, again: {}, gotLive: false };
function setSync(mode) {
  sync.mode = mode;
  const el = $('#sync');
  const map = { ok: 'synced', busy: 'saving', local: 'local', wait: 'waiting', off: 'offline', err: 'syncerr' };
  el.dataset.s = mode === 'off' ? 'local' : mode;
  el.lastElementChild.textContent = t(map[mode] || 'waiting');
}
function persist(docName) {
  state[docName].updatedAt = Date.now();
  store.set('orbit-state', state);
  if (!sync.refs[docName]) return;
  clearTimeout(sync.timers[docName]);
  sync.timers[docName] = setTimeout(() => writeDoc(docName), 1200);
  setSync('busy');
}
async function writeDoc(docName, retried = false) {
  if (sync.writing[docName]) { sync.again[docName] = true; return; }
  sync.writing[docName] = true;
  try {
    await sync.refs[docName].set(clone(state[docName]));
    setSync('ok');
  } catch (e) {
    if (e && e.code === 'unavailable' && !retried) { sync.writing[docName] = false; setTimeout(() => writeDoc(docName, true), 800 + Math.random() * 800); return; }
    setSync(e && e.code === 'unavailable' ? 'off' : 'err');
  }
  sync.writing[docName] = false;
  if (sync.again[docName]) { sync.again[docName] = false; writeDoc(docName); }
}
async function startSync() {
  setSync('wait');
  const cl = window.claude;
  if (!cl || typeof cl.use !== 'function') { setSync('local'); return; }
  let db = null, user = null;
  try { [db, user] = await Promise.all([cl.use('db'), cl.use('user')]); } catch { /* treated as absent */ }
  const id = user ? await user.id().catch(() => null) : null;
  if (!db || !id) { setSync('local'); render(); return; }
  sync.db = db; sync.uid = id;
  const timeout = setTimeout(() => { if (!sync.gotLive) setSync('off'); }, 10000);
  for (const name of DOCS) {
    const ref = db.doc(`data/users/${id}/${name}`);
    sync.refs[name] = ref;
    ref.onSnapshot(snap => {
      if (!snap.metadata.fromCache) { sync.gotLive = true; clearTimeout(timeout); }
      if (snap.metadata.hasPendingWrites) return;
      const remote = snap.exists ? { ...blank()[name], ...snap.data() } : null;
      if (!remote) { if (!snap.metadata.fromCache) writeDoc(name); return; }
      const merged = merge[name](state[name], clone(remote));
      if (name === 'settings') migrateSettings(merged);
      const changed = stable(merged) !== stable(state[name]);
      state[name] = merged;
      store.set('orbit-state', state);
      if (stable(merged) !== stable(remote) && !snap.metadata.fromCache) writeDoc(name);
      else if (!sync.writing[name]) setSync('ok');
      if (changed) softRender();
    }, err => { setSync(err && err.code === 'revoked' ? 'local' : 'err'); });
  }
}

/* ---------------------------------------------------------------- schedule engine */
// the weekly pattern, plus sessions moved to this date, minus sessions moved away
function slotsFor(dateStr) { const mv = state.settings.moves || {}; return (state.settings.slots[dow(dateStr)] || []).filter(x => !(mv[`${dateStr}|${x.t}`])).concat(Object.values(mv).filter(m => m.to === dateStr).map(m => ({ k: m.k, t: m.t, m: m.m, moved: true }))).sort((a, b) => a.t.localeCompare(b.t)); }
function laneMin(dateStr, lane) { return inBreak(dateStr) ? 0 : slotsFor(dateStr).filter(s => s.k === lane).reduce((a, s) => a + (+s.m || 0), 0); }
function mainMin(dateStr) { return laneMin(dateStr, 'main'); }
function weekMin(kind) { return DAYS.reduce((a, d) => a + (state.settings.slots[d] || []).filter(s => s.k === kind).reduce((x, s) => x + (+s.m || 0), 0), 0); }
const stepById = id => STEPS.find(s => s.id === id);
const laneOf = s => (s && s.lane) || 'main';
function activeSteps(lane = 'main') { return STEPS.filter(s => laneOf(s) === lane && !s.fixed && (!s.opt || state.settings.optional)); }
function layout(fromDate, doneHours, lane = 'main') {
  // Walk the calendar from fromDate, pouring each day's minutes for this lane into its steps in order.
  const steps = activeSteps(lane);
  const res = {};
  let carry = doneHours * 60, i = 0, day = fromDate, guard = 0;
  while (i < steps.length && carry >= steps[i].h * 60) { carry -= steps[i].h * 60; res[steps[i].id] = { done: true }; i++; }
  if (i < steps.length) res[steps[i].id] = { start: null, filled: carry };
  while (i < steps.length && day <= ROLL_LIMIT && guard++ < 4000) {
    let avail = laneMin(day, lane);
    while (avail > 0 && i < steps.length) {
      const st = steps[i], r = res[st.id] || (res[st.id] = { start: null, filled: 0 });
      if (!r.start) r.start = day;
      const need = st.h * 60 - r.filled, use = Math.min(need, avail);
      r.filled += use; avail -= use;
      if (r.filled >= st.h * 60 - 0.01) { r.end = day; i++; }
    }
    day = addDays(day, 1);
  }
  return res;
}
// Which lane a log counts toward: by its step (so old Google PM logs count toward the business lane), never for evening logs.
function logLane(l) { if (!l || l.del || l.k === 'eve') return null; const st = stepById(l.s); return st ? laneOf(st) : (l.k === 'side' ? 'side' : 'main'); }
function loggedLane(lane, before) { return Object.values(state.activity.logs).filter(l => logLane(l) === lane && (!before || l.d < before)).reduce((a, l) => a + (+l.m || 0), 0) / 60; }
function loggedMain() { return loggedLane('main'); }
function loggedFor(stepId) { return Object.values(state.activity.logs).filter(l => !l.del && l.k !== 'eve' && l.s === stepId).reduce((a, l) => a + (+l.m || 0), 0) / 60; }
function baseDate() { const s = state.settings.start || PLAN_START; return s > REBASE ? s : REBASE; }
function laneEnd(lane) { const steps = activeSteps(lane), b = layout(baseDate(), loggedLane(lane, baseDate()), lane); return steps.length ? (b[steps[steps.length - 1].id] || {}).end : null; }
function position(lane = 'main') {
  // Plan = hours logged before the re-plan + hours planned since. So the status measures how well you keep the new plan.
  const base = baseDate(), now = today();
  let expected = loggedLane(lane, base);
  for (let d = base; d < now && d <= ROLL_LIMIT; d = addDays(d, 1)) expected += laneMin(d, lane) / 60;
  const actual = loggedLane(lane);
  const steps = activeSteps(lane);
  let acc = 0, cur = steps[steps.length - 1], into = 0;
  for (const s of steps) { if (actual < acc + s.h) { cur = s; into = actual - acc; break; } acc += s.h; }
  const perDay = Math.max(weekMin(lane) / 60 / 7, 0.01);
  const daysDiff = Math.round((actual - expected) / perDay);
  const status = daysDiff < -7 ? 'behind' : daysDiff > 7 ? 'ahead' : 'on_track';
  const total = steps.reduce((a, s) => a + s.h, 0);
  return { lane, expected, actual, cur, into, daysDiff, status, total };
}
function currentPart(step, into) {
  if (!step.parts) return null;
  const sum = step.parts.reduce((a, p) => a + p[1], 0), k = step.h / sum;
  let acc = 0;
  for (const [name, h] of step.parts) { if (into < acc + h * k) return { name, startH: acc, h: h * k }; acc += h * k; }
  return { name: step.parts[step.parts.length - 1][0] };
}
function partStarts(step, startDate, intoHours) {
  // projected start date of each remaining part of a multi-course step, from today.
  if (!step.parts) return [];
  const lane = laneOf(step);
  const sum = step.parts.reduce((a, p) => a + p[1], 0), k = step.h / sum;
  const out = []; let acc = 0;
  for (const [name, h] of step.parts) { if (acc > intoHours + 0.01) out.push({ name, at: acc - intoHours }); acc += h * k; }
  return out.map(p => {
    let need = p.at * 60, d = startDate, g = 0;
    while (need > 0 && g++ < 2000) { need -= laneMin(d, lane); if (need > 0) d = addDays(d, 1); }
    return { name: p.name, date: d };
  });
}
function eveningNow(dateStr) { return EVENING.filter(e => dateStr >= e.s && dateStr <= e.e); }

/* ---------------------------------------------------------------- content */
let catalog = null;
const content = {};
async function loadCatalog() {
  if (catalog) return catalog;
  const r = await fetch('content/catalog.json', { cache: 'no-cache' });
  catalog = await r.json();
  return catalog;
}
const courseById = id => catalog?.courses.find(c => c.id === id);
async function loadCourse(id) {
  if (content[id] !== undefined) return content[id];
  const c = courseById(id);
  if (!c || !c.content) { content[id] = null; return null; }
  try { const r = await fetch(c.content, { cache: 'no-cache' }); content[id] = await r.json(); } catch { content[id] = null; }
  return content[id];
}
let concepts = null;
async function loadConcepts() {
  if (concepts) return concepts;
  try { const r = await fetch('content/concepts.json', { cache: 'no-cache' }); concepts = await r.json(); } catch { concepts = null; }
  return concepts;
}
function modLessons(cc, mid) { return cc?.modules?.[mid]?.lessons || []; }
function allLessons(courseId) {
  const c = courseById(courseId), cc = content[courseId];
  if (!c || !cc) return [];
  return c.modules.flatMap(m => modLessons(cc, m.id).map(l => ({ ...l, mid: m.id })));
}
const lessonDone = id => !!state.progress.lessons[id];
const examRec = id => state.progress.exams[id];
const examPassed = id => !!examRec(id)?.passedAt;
let uni = null; // schools, programmes, course sheets
async function loadUni() { if (uni) return uni; try { uni = await (await fetch('content/university.json', { cache: 'no-cache' })).json(); } catch { uni = null; } return uni; }
const sheetOf = id => uni?.courses?.[id] || {};
const courseDone = id => { const c = content[id]; if (state.work.ext[id] && !state.work.ext[id].del) return true; return examPassed(`${id}-final`) && (!c?.practical || examPassed(`${id}-practical`)) && proofDone(id); };
// practical competency (Decision 001): some courses also need a passed project. Courses finished before the rule keep their result.
const proofDone = id => { const p = sheetOf(id).proof; return !p || !!state.work.projects[p]?.passedAt || (examRec(`${id}-final`)?.passedAt || '9') < '2026-12-24T01'; };
const missingPrereqs = id => (sheetOf(id).pre || []).filter(p => !courseDone(p));
const courseStarted = id => Object.keys(state.progress.lessons).some(k => k.startsWith(`${id}-`)) || Object.keys(state.progress.exams).some(k => k.startsWith(`${id}-`));
// A course opens when its prerequisites are finished, when it was already started, or when Joe chooses to open it anyway.
const courseLocked = id => missingPrereqs(id).length > 0 && !courseStarted(id) && !state.work.open[id];
function moduleUnlocked(course, idx) {
  if (courseLocked(course.id)) return false;
  if (idx === 0 || examPassed(`${course.id}-final`)) return true;
  const cc = content[course.id];
  const prev = course.modules[idx - 1];
  if (!cc?.modules?.[prev.id]) return false;
  return examPassed(`${course.id}-${prev.id}`);
}
function nextLesson(courseId) {
  const c = courseById(courseId), cc = content[courseId];
  if (!c || !cc) return null;
  for (let i = 0; i < c.modules.length; i++) {
    if (!moduleUnlocked(c, i)) return null;
    const m = c.modules[i];
    for (const l of modLessons(cc, m.id)) if (!lessonDone(l.id)) return { course: c, module: m, lesson: l };
  }
  return null;
}
function findLesson(lessonId) {
  for (const c of catalog?.courses || []) {
    const cc = content[c.id]; if (!cc) continue;
    for (const m of c.modules) { const ls = modLessons(cc, m.id); const i = ls.findIndex(l => l.id === lessonId); if (i >= 0) return { course: c, module: m, lesson: ls[i], index: i, list: ls }; }
  }
  return null;
}
function questionById(qid) {
  for (const [cid, cc] of Object.entries(content)) {
    if (!cc) continue;
    for (const [mid, m] of Object.entries(cc.modules || {})) {
      for (const l of m.lessons || []) for (const q of l.quiz || []) if (`${l.id}-${q.id}` === qid) return { q, lesson: l };
      for (const q of m.exam?.questions || []) if (`${cid}-${mid}-${q.id}` === qid) return { q, lesson: (m.lessons || []).find(l => l.id === q.lesson) || { title: T('Module exam', 'Examen du module') } };
    }
  }
  return null;
}
// closed formats: multiple choice, true or false (two options), a number with a tolerance, a short text
const norm = x => String(x ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`"“”«»]/g, "'").replace(/\s+/g, ' ').trim();
const toNum = x => { const m = String(x ?? '').replace(/\s/g, '').replace(',', '.').replace('−', '-').match(/^(-?[\d.]+(?:e-?\d+)?)(?:\/(-?[\d.]+))?%?$/i); return m ? +m[1] / (m[2] ? +m[2] : 1) : NaN; };
function isRight(q, a) {
  if (a == null || a === '') return false;
  if (q.type === 'num') { const v = toNum(a); return Number.isFinite(v) && Math.abs(v - q.answer) <= (q.tol ?? Math.max(1e-9, Math.abs(q.answer) * 0.005)); }
  if (q.type === 'short') { const v = norm(a); return (q.accept || []).some(x => x.startsWith('/') ? new RegExp(x.slice(1, -1), 'i').test(v) : norm(x) === v); }
  return a === q.answer;
}
// running estimate of how well each lesson is known: recent answers count most
function noteSkill(lessonId, ok) { const sk = state.work.skill, x = sk[lessonId] || { r: 0.5, n: 0 }; const w = Math.max(0.22, 1 / (x.n + 1.5)); sk[lessonId] = { r: +(x.r * (1 - w) + (ok ? 1 : 0) * w).toFixed(3), n: x.n + 1, at: Date.now() }; clearTimeout(noteSkill.t); noteSkill.t = setTimeout(() => persist('work'), 400); }
function addAttempt(o) { state.work.attempts[uid()] = { at: Date.now(), ...o }; persist('work'); }
function noteMistake(qid, wrong) {
  const m = state.activity.mistakes || (state.activity.mistakes = {});
  if (wrong) m[qid] = { n: (m[qid]?.n || 0) + 1, at: Date.now(), fixed: false };
  else if (m[qid] && !m[qid].fixed) m[qid] = { ...m[qid], fixed: true, at: Date.now() };
}
function masteryOf(c, m) {
  const ls = modLessons(content[c.id], m.id); if (!ls.length) return null;
  const done = ls.filter(l => lessonDone(l.id));
  const ex = examRec(`${c.id}-${m.id}`);
  const avg = done.length ? done.reduce((a, l) => a + (state.progress.lessons[l.id].score || 0), 0) / done.length : 0;
  if (ex?.passedAt && ex.best >= 0.9 && avg >= 0.75 && done.length === ls.length) return 3;
  if (ex?.passedAt) return 2;
  if (done.length) return 1;
  return 0;
}
const MASTERY = [T('Not yet', 'Pas encore'), T('Developing', 'En progrès'), T('Solid', 'Solide'), T('Mastered', 'Maîtrisé')];

/* ---------------------------------------------------------------- activity helpers */
function bumpDay(field) { const d = today(); const x = state.activity.days[d] || { l: 0, r: 0 }; x[field] = (x[field] || 0) + 1; state.activity.days[d] = x; }
function activeOn(d) {
  const x = state.activity.days[d];
  if (x && ((x.l || 0) > 0 || (x.r || 0) >= 5)) return true;
  return Object.values(state.activity.logs).some(l => !l.del && l.d === d && l.m >= 15);
}
function plannedOn(d) { return !inBreak(d) && (state.settings.slots[dow(d)] || []).length > 0; }
function streak() {
  let n = 0, d = today(), g = 0;
  if (!activeOn(d)) d = addDays(d, -1);
  while (g++ < 1000 && d >= (state.settings.start || PLAN_START)) {
    if (!plannedOn(d)) { d = addDays(d, -1); continue; }
    if (!activeOn(d)) break;
    n++; d = addDays(d, -1);
  }
  return n;
}
function dueReviews() {
  const now = today();
  return Object.entries(state.activity.reviews).filter(([, r]) => r.due <= now).sort((a, b) => a[1].due.localeCompare(b[1].due)).map(([k]) => k);
}

/* ---------------------------------------------------------------- ui state */
const ui = { answers: {}, practice: {}, exam: null, review: null, slotsDraft: null, weeklyDraft: null };
const viewEl = () => $('#view');

/* ---------------------------------------------------------------- router */
const registry = { views: {}, actions: {}, match: [], after: {}, tabs: {} };
const ROUTES = ['today', 'roadmap', 'courses', 'review', 'progress', 'prefs', 'weekly', 'concepts'];
function route() {
  const h = (location.hash || '#today').slice(1);
  if (ROUTES.includes(h)) return { name: h };
  let m;
  if ((m = h.match(/^course-([a-z0-9]+)$/))) return { name: 'course', id: m[1] };
  if ((m = h.match(/^lesson-([a-z0-9-]+)$/))) return { name: 'lesson', id: m[1] };
  if ((m = h.match(/^exam-([a-z0-9-]+)$/))) return { name: 'exam', id: m[1] };
  if ((m = h.match(/^cert-([a-z0-9]+)$/))) return { name: 'cert', id: m[1] };
  if (registry.views[h]) return { name: h };
  for (const [re, name] of registry.match) if ((m = h.match(re))) return { name, id: m[1] };
  return { name: 'today' };
}
async function render(anim = false) {
  await Promise.all([loadCatalog().catch(() => null), loadUni()]);
  const r = route();
  const tab = { course: 'courses', lesson: 'courses', exam: 'exams', cert: 'certificates', weekly: 'schedule', progress: 'record' }[r.name] ?? registry.tabs[r.name] ?? r.name;
  document.querySelectorAll('.tabs a, .side a').forEach(a => { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  $('#lang').textContent = lang() === 'fr' ? 'EN' : 'FR';
  document.documentElement.lang = lang();
  // make sure the content the view needs is loaded
  const need = new Set(['pm101', 'agent101', position('main').cur.id, position('side').cur.id, ...eveningNow(today()).map(e => e.course).filter(Boolean)]);
  if (r.name === 'course' || r.name === 'cert') need.add(r.id);
  if (r.name === 'lesson' || r.name === 'exam') need.add(r.id.split('-')[0]);
  if (['concepts', 'courses', 'progress'].includes(r.name)) {
    await loadConcepts();
    (concepts?.groups || []).forEach(g => g.items.forEach(it => need.add(it.where.course || (it.where.lesson || '').split('-')[0])));
  }
  if (!['roadmap', 'prefs', 'weekly', 'review'].includes(r.name)) await loadConcepts().catch(() => null);
  if (r.name === 'course') (sheetOf(r.id).pre || []).forEach(p => need.add(p));
  if (registry.needAll?.(r)) (catalog?.courses || []).filter(c => c.content).forEach(c => need.add(c.id));
  await Promise.all([...need].filter(Boolean).map(loadCourse));
  const views = { today: vToday, roadmap: vRoadmap, courses: vCourses, course: vCourse, lesson: vLesson, exam: vExam, review: vReview, progress: vProgress, weekly: vWeekly, prefs: vSettings, cert: vCert, concepts: vConcepts, ...registry.views };
  if (registry.before) await registry.before(r);
  cleanupScenes();
  if (r.name === 'concepts') await loadSky().catch(() => {});
  applyTheme();
  document.body.dataset.route = r.name;
  document.body.toggleAttribute('data-wide', ['roadmap', 'concepts', 'lab-open', 'record', 'tutor', 'projects'].includes(r.name));
  viewEl().innerHTML = views[r.name](r);
  if (anim && !REDUCED) { const v = viewEl(); v.classList.remove('enter'); void v.offsetWidth; v.classList.add('enter'); }
  mountScenes(); mountSky(); registry.after[r.name]?.(r);
  document.querySelectorAll('[data-run]').forEach(h => { const l = findLesson(h.dataset.run)?.lesson; if (l && window.Orbit.py) window.Orbit.py.runner(h, { code: l.deep.run.code, inputs: l.deep.run.inputs ?? null, label: L(l.title), limit: 30 }); });
  if (r.name === 'lesson') wireLessonExtras(r.id);
  const due = dueReviews().length; for (const b of [$('#due-badge'), $('#due-badge2')]) { b.hidden = !due; b.textContent = due; }
  setSync(sync.mode);
  if (r.name === 'today') tickTimer();
}
function softRender() { const r = route().name; if (!['lesson', 'exam', 'review', 'prefs', 'weekly'].includes(r) && !registry.quiet?.includes(r)) render(); }
window.addEventListener('hashchange', () => { const n = route().name; if (n === 'review') ui.review = null; if (n === 'prefs') ui.slotsDraft = null; if (n === 'weekly') ui.weeklyDraft = null; render(true).then(() => { window.scrollTo(0, 0); viewEl().focus({ preventScroll: true }); }); });

/* ---------------------------------------------------------------- shared view parts */
function pill(status) {
  const cls = { on_track: 'good', behind: 'warn', ahead: 'info' }[status];
  return `<span class="pill ${cls}">${esc(t(status))}</span>`;
}
function orbitSVG(pos, big) {
  // One full turn is the whole lane. The trail grows behind the lamp, like the logo; the hollow ring is where the plan expects you.
  const total = Math.max(pos.total, .01), A = h => clampN(h / total, 0, 1), C = 120, R = 98;
  const pt = (f, r) => { const a = (f * 360 - 90) * Math.PI / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
  const n2 = x => x.toFixed(1), a = A(pos.actual), e = A(pos.expected);
  let acc = 0, last = null, ticks = '';
  for (const st of activeSteps(pos.lane)) { const f = A(acc), ph = st.ph !== last, [x1, y1] = pt(f, R + 9), [x2, y2] = pt(f, R + (ph ? 17 : 13)); ticks += `<line class="tick${ph ? ' ph' : ''}" x1="${n2(x1)}" y1="${n2(y1)}" x2="${n2(x2)}" y2="${n2(y2)}"/>`; last = st.ph; acc += st.h; }
  let trail = '';
  if (a > .002) { const N = Math.max(8, Math.round(a * 120)), o = [], i = []; for (let k = 0; k <= N; k++) { const q = k / N, w = 1 + 10 * q * Math.min(1, .35 + a); o.push(pt(q * a, R + w / 2)); i.push(pt(q * a, R - w / 2)); } trail = `<path class="trail" d="M${o.concat(i.reverse()).map(p => `${n2(p[0])} ${n2(p[1])}`).join('L')}Z"/>`; }
  const [yx, yy] = pt(a, R), [px, py] = pt(e, R), near = Math.abs(a - e) < .02;
  const pct = Math.floor(a * 100);
  return `<svg class="orb" viewBox="0 0 240 240" role="img" aria-label="${esc(`${t('you')} ${fmtH(pos.actual)} h, ${t('plan')} ${fmtH(pos.expected)} h, ${t('of')} ${fmtH(total)} h`)}"><circle class="base" cx="${C}" cy="${C}" r="${R}"/>${ticks}${trail}
    <circle class="plan" cx="${n2(px)}" cy="${n2(py)}" r="${near ? 15 : 8}"/><circle class="halo" cx="${n2(yx)}" cy="${n2(yy)}" r="${near ? 11 : 19}"/><circle class="you" cx="${n2(yx)}" cy="${n2(yy)}" r="9"/>
    ${big ? `<text class="big" x="${C}" y="${C + 4}">${esc(fmtH(pos.actual))} h</text><text class="sub" x="${C}" y="${C + 26}">${esc(t('of'))} ${esc(fmtH(Math.round(total)))} h</text>` : `<text class="big" x="${C}" y="${C + 14}" style="font-size:44px">${pct}%</text>`}</svg>`;
}
const clampN = (x, a, b) => Math.max(a, Math.min(b, x));
function realLink(c) { return c.real?.url ? `<a href="${esc(c.real.url)}" target="_blank" rel="noopener">${esc(L(c.real.name))}</a>` : esc(L(c.real?.name)); }
function frNote(o) { return lang() === 'fr' && !hasFr(o) ? `<p class="note">${esc(t('fr_missing'))}</p>` : ''; }

/* ---------------------------------------------------------------- views */
function statusLineFor(pos) {
  const dd = Math.abs(pos.daysDiff);
  if (pos.status === 'on_track' && pos.actual === 0 && pos.expected === 0) return pos.lane === 'side' ? LX('Runs beside the AI path', 'Avance à côté du parcours IA') : t('status_line_start');
  if (pos.status === 'on_track') return LX(`${fmtH(pos.actual)} h logged, plan ${fmtH(pos.expected)} h`, `${fmtH(pos.actual)} h enregistrées, plan ${fmtH(pos.expected)} h`);
  return `${dd} ${dd === 1 ? t('day') : t('days')} ${pos.status === 'behind' ? t('behind').toLowerCase() : t('ahead').toLowerCase()}, ${fmtH(pos.actual)} ${t('of')} ${fmtH(pos.expected)} h`;
}
// which constellation hangs over the lake: the one you are lighting, else the one with the most stars ready to learn
function heroSky() {
  if (!concepts) return { group: 'llm', lit: [] };
  const rank = concepts.groups.map(g => { const st = g.items.map(conceptState), n = x => st.filter(y => y === x).length; return { id: g.id, lit: st.map(isLit), full: st.every(isLit), a: st.filter(isLit).length + n('started') + n('pending'), r: n('ready') }; });
  const open = rank.filter(x => !x.full), pick = (open.length ? open : rank).sort((x, y) => (y.a - x.a) || (y.r - x.r))[0];
  return { group: pick.id, lit: pick.lit };
}
function vToday() {
  const now = today();
  const pos = position('main'), sp = position('side');
  const cur = pos.cur, scur = sp.cur;
  const eve = eveningNow(now), slots = slotsFor(now), due = dueReviews().length, timer = store.get('orbit-timer');
  const proj = layout(now, pos.actual, 'main'), sproj = layout(now, sp.actual, 'side');
  const pr = proj[cur.id] || {}, spr = sproj[scur.id] || {};
  const seen = new Set();
  const lessonsList = [
    { k: 'main', nl: nextLesson(cur.id) }, { k: 'side', nl: nextLesson(scur.id) },
    ...eve.filter(e => e.course).map(e => ({ k: 'eve', nl: nextLesson(e.course) }))
  ].filter(x => x.nl && !seen.has(x.nl.lesson.id) && seen.add(x.nl.lesson.id));
  const kindLabel = k => ({ main: t('main'), side: LX('Business lane', 'Voie business'), eve: LX('Evening track', 'Parcours du soir') }[k]);
  const first = lessonsList[0], rest = lessonsList.slice(1);
  const upcoming = [];
  for (const [p, c, pj] of [[pos, cur, proj], [sp, scur, sproj]]) {
    partStarts(c, now, p.into).slice(0, 1).forEach(x => upcoming.push({ name: L(x.name).replace(' · ', LX(': ', ' : ')), sub: L(c.t), date: x.date, aid: c.p === 'Coursera' }));
    activeSteps(p.lane).filter(s => (pj[s.id] || {}).start && !(pj[s.id] || {}).done && s.id !== c.id).slice(0, 1)
      .forEach(s => upcoming.push({ name: L(s.t), sub: `${t('step')} ${s.n.replace(/^0/, '')}`, date: pj[s.id].start, aid: s.p === 'Coursera' }));
  }
  upcoming.sort((a, b) => a.date.localeCompare(b.date));
  const brk = inBreak(now) ? BREAKS.find(([a, b]) => now >= a && now <= b) : null;
  const slotName = s => s.k === 'main' ? L(cur.t) : s.k === 'side' ? L(scur.t) : (eve.map(e => L(e.t)).join(LX(' and ', ' et ')) || t('eve'));
  const mins = slots.reduce((a, s) => a + (+s.m || 0), 0), hm = new Date().toTimeString().slice(0, 5), nextSlot = slots.find(s => addMin(s.t, +s.m) > hm);
  const head = brk ? LX(`On break until ${fmtLong(addDays(brk[1], 1))}`, `En pause jusqu’au ${fmtLong(addDays(brk[1], 1))}`)
    : mins ? LX(`${fmtDur(mins)} of study today`, `${fmtDur(mins)} d’étude aujourd’hui`) : LX('Rest day', 'Jour de repos');
  const day = fmtLong(now, { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, x => x.toUpperCase());
  const sub = !brk && nextSlot ? LX(`${day}. ${kindLabel(nextSlot.k)} at ${fmtClock(nextSlot.t)}.`, `${day}. ${kindLabel(nextSlot.k)} à ${fmtClock(nextSlot.t)}.`) : `${day}.`;
  const lamps = lampCount(), cm = conceptCounts();
  const orbRow = (p, s, title, prj, sm) => { const part = currentPart(s, p.into); return `<section class="card"><a class="orb-row${sm ? ' sm' : ''}" href="#roadmap" style="color:inherit;text-decoration:none">${orbitSVG(p)}<span class="stack" style="gap:5px"><span class="row between"><span style="font:400 ${sm ? 20 : 23}px/1.2 var(--display)">${esc(title)}</span>${p.status === 'on_track' && !p.actual ? '' : pill(p.status)}</span><b>${esc(L(s.t))}</b>${part && p.actual ? `<span class="muted small">${esc(t('current_part'))} ${esc(L(part.name))}</span>` : ''}<span class="muted small">${esc(statusLineFor(p))}. ${esc(LX('This step should end', 'Cette étape devrait finir'))} ${esc(LX('on', 'le'))} ${esc(fmtDate(prj.end))}.</span></span></a></section>`; };
  const nf = nextFree(now);

  return `
  <section class="hero"><canvas data-lake aria-hidden="true"></canvas>
    <div class="hero-in"><h1>${esc(head)}</h1><p>${esc(sub)}</p></div>
    <div class="hero-foot"><a href="#progress"><b>${lamps}</b>${esc(lamps === 1 ? LX('lamp lit', 'lampe allumée') : lamps ? LX('lamps lit', 'lampes allumées') : LX('lamps lit. The first is waiting', 'lampe allumée. La première attend'))}</a>
    ${cm ? `<a href="#concepts"><b>${cm.lit} ${esc(t('of'))} ${cm.total}</b>${esc(LX('stars lit', 'étoiles allumées'))}</a>` : ''}</div></section>
  <div class="today-grid"><div>
  <section class="panel lift">
    ${first ? `<h2>${tx(first.nl.lesson.title)}</h2>${metaLine([esc(kindLabel(first.k)), esc(first.nl.course.code), `${first.nl.lesson.minutes} ${esc(t('minutes'))}`])}
      <a class="btn primary block" href="#lesson-${esc(first.nl.lesson.id)}">${esc(t('continue_lesson'))}</a>`
    : `<h2>${esc(LX('Every lesson is done', 'Toutes les leçons sont faites'))}</h2><p>${esc(t('all_done_avail'))}</p><button class="btn primary block" data-action="log">${esc(t('log_time'))}</button>`}
    ${rest.length ? `<div class="list">${rest.map(x => `<a class="item" href="#lesson-${esc(x.nl.lesson.id)}"><span class="grow"><span class="t">${tx(x.nl.lesson.title)}</span><span class="s"><span class="sp">${esc(kindLabel(x.k))}</span><span class="sp">${x.nl.lesson.minutes} ${esc(t('minutes'))}</span></span></span></a>`).join('')}</div>` : ''}
  </section>
  ${!state.settings.replanSeen ? `<section class="replan card"><h2>${esc(t('replan_title'))}</h2><p>${esc(t('replan_body'))}</p><div class="row"><button class="btn small" data-action="replan-ok">${esc(t('replan_ok'))}</button><a class="link" href="#prefs">${esc(LX('Change my hours', 'Changer mes heures'))}</a></div></section>` : ''}
  <section class="card">
    <h2>${esc(brk ? LX('Study when you feel like it', 'Étudiez si l’envie vient') : t('today_slots'))}</h2>
    ${brk ? `<p class="muted">${esc(LX('Nothing is planned during the break. Any lesson you finish now still lights a lamp.', 'Rien n’est prévu pendant la pause. Chaque leçon terminée maintenant allume quand même une lampe.'))}</p>`
      : slots.length ? `<div class="list">${slots.map(s => `<div class="item"><span class="when">${esc(fmtClock(s.t))}</span><span class="grow"><span class="t">${esc(slotName(s))}</span><span class="s">${esc(kindLabel(s.k))}, ${esc(fmtDur(+s.m))}</span></span></div>`).join('')}</div>`
        : `<p class="muted">${esc(LX('No study is planned today.', 'Aucune étude prévue aujourd’hui.'))}</p>`}
    <div class="row">
      ${timer ? `<button class="btn" data-action="timer-stop">${esc(t('stop_timer'))} <span class="mono" id="timer-el">0:00</span></button>` : `<button class="btn" data-action="timer-start">${esc(t('start_timer'))}</button>`}
      <button class="link" data-action="log">${esc(t('log_time'))}</button>
    </div>
  </section>
  ${upcoming.length ? `<section class="card later"><h2>${esc(t('coming_up'))}</h2><div class="list">${upcoming.slice(0, 4).map(u => `<div class="item"><span class="when">${esc(fmtDate(u.date, false))}</span><span class="grow"><span class="t">${esc(u.name)}</span><span class="s">${esc(u.sub)}</span>${u.aid ? `<span class="s">${addDays(u.date, -21) <= now ? esc(t('apply_aid_now')) : `${esc(t('apply_aid'))} ${esc(fmtDate(addDays(u.date, -21)))}`}</span>` : ''}</span></div>`).join('')}</div></section>` : ''}
  </div><div>
  ${orbRow(pos, cur, t('now_step'), pr)}
  ${orbRow(sp, scur, t('side_now'), spr, true)}
  <section class="grid2 stats">
    <a class="stat" href="#review"><b>${due}</b><span>${esc(due === 1 ? LX('question to review', 'question à réviser') : t('reviews_due'))}</span></a>
    <a class="stat" href="#progress"><b>${streak()}</b><span>${esc(LX('days in a row', 'jours d’affilée'))}</span></a>
  </section>
  ${registry.dash?.() || ''}
  ${dow(now) === 'sun' ? `<section class="card"><h2>${esc(t('sunday_title'))}</h2><div><a class="btn" href="#weekly">${esc(t('sunday_open'))}</a></div></section>` : ''}
  ${nf ? `<section class="card extra"><h2>${esc(LX('A free certificate you can earn now', 'Un certificat gratuit à obtenir maintenant'))}</h2><div class="stack"><b>${tx(nf.it.t)}</b>${metaLine([esc(nf.it.provider), esc(nf.it.mins)])}<p class="muted small">${tx(nf.it.cred)}</p></div><div class="row"><a class="btn" href="${esc(nf.it.url)}" target="_blank" rel="noopener">${esc(LX('Open the course', 'Ouvrir le cours'))}</a><a class="link" href="#course-${nf.c.id}">${esc(LX('See all 11', 'Voir les 11'))}</a></div></section>` : ''}
  </div></div>`;
}

function laneRows(lane, pos, now) {
  const base = layout(baseDate(), loggedLane(lane, baseDate()), lane), proj = layout(now, pos.actual, lane);
  let lastPh = null;
  const span = o => `${esc(fmtDate(o.start, false))} ${esc(LX('to', 'au'))} ${esc(fmtDate(o.end))}`;
  return STEPS.filter(s => laneOf(s) === lane).map(s => {
    const phHead = s.ph !== lastPh ? `<h3 class="phase-h">${esc(L(PHASES[s.ph]))}</h3>` : ''; lastPh = s.ph;
    const isCur = s.id === pos.cur.id, skipped = s.opt && !state.settings.optional;
    const b = s.fixed ? { start: s.fixed[0], end: s.fixed[1] } : base[s.id] || {}, p = s.fixed ? b : proj[s.id] || {};
    const lg = loggedFor(s.id), hasCourse = !!courseById(s.id), slip = !s.fixed && !p.done && p.end && b.end && p.end !== b.end;
    const meta = skipped ? `<span class="s">${esc(LX('Only if you are ahead', 'Seulement si vous êtes en avance'))}</span>`
      : `<span class="s">${span(b)}</span>${slip ? `<span class="s">${esc(LX('Now expected to end', 'Fin attendue maintenant'))} ${esc(fmtDate(p.end))}</span>` : ''}${!s.fixed ? `<span class="s"><span class="sp">${lg ? `${fmtH(lg)} ${esc(t('of'))} ` : ''}${fmtH(s.h)} h</span><span>${esc(L(s.p))}</span></span>` : ''}`;
    return `${phHead}<${hasCourse ? `a href="#course-${s.id}"` : 'div'} class="item${isCur ? ' current' : ''}"><span class="step-n">${s.n.replace(/^0/, '')}</span><span class="grow"><span class="t">${tx(s.t)}</span>${meta}</span>${p.done ? '<span class="mark done"></span>' : isCur ? `<span class="pill info">${esc(LX('You are here', 'Vous êtes ici'))}</span>` : ''}</${hasCourse ? 'a' : 'div'}>`;
  }).join('');
}
function vRoadmap() {
  const now = today(), pos = position('main'), sp = position('side');
  const end = layout(now, pos.actual, 'main'), steps = activeSteps('main');
  const last = steps.length ? (end[steps[steps.length - 1].id] || {}).end : null, late = !last || last >= POSITIONING;
  const eve = EVENING.map(e => {
    const live = now >= e.s && now <= e.e, href = e.course && courseById(e.course) ? `#course-${e.course}` : null;
    return `<${href ? `a href="${href}"` : 'div'} class="item"><span class="grow"><span class="t">${tx(e.t)}</span><span class="s">${esc(fmtDate(e.s, false))} ${esc(LX('to', 'au'))} ${esc(fmtDate(e.e))}</span></span>${live ? `<span class="pill info">${esc(LX('Now', 'En cours'))}</span>` : ''}</${href ? 'a' : 'div'}>`;
  }).join('');
  const hpw = k => `${fmtH(weekMin(k) / 60)} h ${t('per_week')}`;
  const orb = (p, k) => `<div class="orb-big">${orbitSVG(p, true)}</div><p class="key"><span><i></i>${esc(t('you'))}</span><span><i class="p"></i>${esc(t('plan'))}</span></p>`;
  return `
  <div class="split"><div class="stick card"><h1>${esc(t('tab_roadmap'))}</h1><p class="muted">${esc(t('roadmap_lead'))}</p>${orb(pos)}
    <p class="small" style="${late ? 'color:var(--warn)' : ''}">${esc(late ? t('finish_late') : t('finish_ok'))}</p>
    <label class="check"><input type="checkbox" data-action="toggle-opt" ${state.settings.optional ? 'checked' : ''}> ${esc(t('include_opt'))}</label></div>
  <section class="card"><div class="section-title"><h2>${esc(L(LANES.main))}</h2><span class="muted small">${hpw('main')}</span></div><div class="list">${laneRows('main', pos, now)}</div></section></div>
  <div class="split"><div class="stick card"><div class="section-title"><h2>${esc(L(LANES.side))}</h2><span class="muted small">${hpw('side')}</span></div><p class="muted">${esc(LX('A lighter lane that moves on its own hours, beside the AI path.', 'Une voie plus légère qui avance avec ses propres heures, à côté du parcours IA.'))}</p><div style="max-width:220px;margin:0 auto;width:100%">${orbitSVG(sp, true)}</div></div>
  <section class="card"><div class="list">${laneRows('side', sp, now)}</div></section></div>
  <div class="split"><div class="card"><div class="section-title"><h2>${esc(t('evening_items'))}</h2><span class="muted small">${hpw('eve')}</span></div></div><section class="card"><div class="list">${eve}</div></section></div>`;
}

function courseStats(c) {
  const ls = allLessons(c.id);
  const done = ls.filter(l => lessonDone(l.id)).length;
  const exams = c.modules.filter(m => examPassed(`${c.id}-${m.id}`)).length;
  return { total: ls.length, done, exams };
}
function vCourses() {
  if (!catalog) return `<p class="empty">${esc(LX('The course list did not load. Check your connection and reopen Orbit.', 'La liste des cours ne s’est pas chargée. Vérifiez la connexion et rouvrez Orbit.'))}</p>`;
  const pos = position('main'), sp = position('side');
  const card = c => {
    const st = courseStats(c), step = STEPS.find(s => s.id === c.id);
    const isNow = c.id === pos.cur.id || c.id === sp.cur.id || EVENING.some(e => e.course === c.id && today() >= e.s && today() <= e.e);
    return `<a class="item${isNow ? ' current' : ''}" href="#course-${c.id}"><span class="step-n">${esc(String(c.badge || (step ? step.n : '')).replace(/^0/, ''))}</span><span class="grow"><span class="t">${tx(c.title)}</span><span class="s"><span class="sp">${esc(c.code)}</span>${st.total ? (st.done ? `${st.done} ${esc(t('of'))} ${st.total} ${esc(t('lessons'))}` : `${st.total} ${esc(t('lessons'))}`) : esc(t('being_written'))}</span></span>${isNow ? `<span class="pill info">${esc(LX('Now', 'En cours'))}</span>` : ''}</a>`;
  };
  const inLane = lane => catalog.courses.filter(c => c.kind === 'main' && (c.lane || 'main') === lane), cm = conceptCounts();
  const sect = (h, list) => `<section class="card"><h2>${esc(h)}</h2><div class="list">${list}</div></section>`;
  return `
  <section class="stack"><h1>${esc(t('tab_courses'))}</h1><p class="muted">${esc(t('courses_lead'))}</p></section>
  ${cm ? `<a class="panel" href="#concepts" style="display:grid;grid-template-columns:116px minmax(0,1fr);gap:18px;align-items:center;color:inherit;text-decoration:none"><canvas data-minisky aria-hidden="true" style="width:116px;height:116px;pointer-events:none"></canvas><span class="stack"><span style="font:400 23px/1.2 var(--display)">${esc(t('concepts_title'))}</span><span class="muted">${cm.lit} ${esc(t('of'))} ${cm.total} ${esc(t('concepts_lit'))}</span></span></a>` : ''}
  ${sect(t('main_courses'), inLane('main').map(card).join(''))}
  ${sect(t('tracks'), catalog.courses.filter(c => c.kind === 'track').map(card).join(''))}
  ${sect(L(LANES.side), inLane('side').map(card).join(''))}
  ${catalog.courses.filter(c => c.kind === 'bonus').map(c => { const n = (c.items || []).length, d = (c.items || []).filter(it => freeDone(c, it)).length; return sect(LX('Free certificates', 'Certificats gratuits'), `<a class="item" href="#course-${c.id}"><span class="grow"><span class="t">${esc(LX('11 short courses that end with a badge or certificate', '11 cours courts qui finissent par un badge ou un certificat'))}</span><span class="s">${d} ${esc(t('of'))} ${n} ${esc(LX('done', 'faits'))}</span></span></a>`); }).join('')}`;
}
/* concept map: 64 ideas, each tied to the lesson or module that teaches it */
// how much of a lesson is probably still remembered: each review question fades with time since it was last seen
function retention(lessonId) {
  const f = findLesson(lessonId); if (!f) return 1;
  const rs = (f.lesson.quiz || []).map(q => state.activity.reviews[`${lessonId}-${q.id}`]).filter(Boolean); if (!rs.length) return 1;
  return rs.reduce((a, r) => a + Math.pow(0.9, (Date.now() - (r.at || Date.now())) / 864e5 / Math.max(1, ivlOf(r))), 0) / rs.length;
}
const openMistakes = lessonId => { const f = findLesson(lessonId); if (!f) return 0; const m = state.activity.mistakes || {}, ex = content[f.course.id]?.modules?.[f.module.id]?.exam?.questions || []; return (f.lesson.quiz || []).filter(q => m[`${lessonId}-${q.id}`] && !m[`${lessonId}-${q.id}`].fixed).length + ex.filter(q => q.lesson === lessonId && m[`${f.course.id}-${f.module.id}-${q.id}`] && !m[`${f.course.id}-${f.module.id}-${q.id}`].fixed).length; };
const slipping = lessonId => { const sk = state.work.skill[lessonId]; return retention(lessonId) < 0.5 || openMistakes(lessonId) >= 3 || (sk && sk.n >= 6 && sk.r < 0.5); };
/* lit = mastered (assessment passed with 80%), revise = mastered but fading, pending = lesson done but its assessment is not passed yet,
   started = learning, ready = not started, later = not started and not written yet */
function conceptState(it) {
  const w = it.where;
  if (w.lesson) {
    const rec = state.progress.lessons[w.lesson], f = findLesson(w.lesson), exOk = f && examPassed(`${f.course.id}-${f.module.id}`);
    if ((rec && (rec.score || 0) >= PASS) || (rec && exOk)) return slipping(w.lesson) ? 'revise' : 'lit';
    if (rec) return 'pending';
    if (f && modLessons(content[f.course.id], f.module.id).some(l => lessonDone(l.id))) return 'started';
    return f && moduleUnlocked(f.course, f.course.modules.indexOf(f.module)) ? 'ready' : 'later';
  }
  const ls = modLessons(content[w.course], w.module);
  if (examPassed(`${w.course}-${w.module}`)) return ls.length && ls.filter(l => slipping(l.id)).length >= ls.length / 2 ? 'revise' : 'lit';
  if (ls.length && ls.every(l => lessonDone(l.id))) return 'pending';
  if (ls.some(l => lessonDone(l.id))) return 'started';
  return ls.length ? 'ready' : 'later';
}
const isLit = x => x === 'lit' || x === 'revise';
function conceptCounts() {
  if (!concepts) return null;
  const all = concepts.groups.flatMap(g => g.items);
  return { total: all.length, lit: all.filter(it => isLit(conceptState(it))).length };
}
function conceptWhere(it) {
  const w = it.where;
  if (w.lesson) { const f = findLesson(w.lesson); return { href: `#lesson-${w.lesson}`, label: f ? `${f.course.code}, ${L(f.lesson.title)}` : L(it.name) }; }
  const c = courseById(w.course), st = stepById(w.course);
  return { href: `#course-${w.course}`, label: c ? `${c.code}${st ? `, ${t('step').toLowerCase()} ${st.n.replace(/^0/, '')}` : ''}` : w.course };
}
function vConcepts() {
  if (!concepts) return `<p class="empty">${esc(LX('The concept map did not load. Check your connection and reopen this page.', 'La carte des concepts ne s’est pas chargée. Vérifiez la connexion et rouvrez cette page.'))}</p>`;
  const cm = conceptCounts(), sk = ui.sky ||= { g: null, i: -1 };
  const label = { lit: LX('Mastered', 'Maîtrisé'), revise: LX('Needs revision', 'À réviser'), pending: LX('Assessment pending', 'Évaluation à passer'), started: LX('Learning', 'En cours'), ready: LX('Not started', 'Pas commencé'), later: LX('Not started, lessons not written yet', 'Pas commencé, leçons pas encore écrites') };
  const cons = id => window.OrbitSky?.consOf(id);
  const row = (g, it, i) => { const s = conceptState(it), w = conceptWhere(it), pick = sk.g === g.id && sk.i === i; return `<a class="item${pick ? ' pick' : ''}" id="star-${g.id}-${i}" href="${esc(w.href)}"><span class="star ${s}"><i></i></span><span class="grow"><span class="t">${tx(it.name)}</span><span class="s">${tx(it.desc)}</span><span class="s"><span class="sp">${esc(label[s])}</span><span>${esc(w.label)}</span></span></span></a>`; };
  const shown = sk.g ? concepts.groups.filter(g => g.id === sk.g) : concepts.groups;
  const groups = shown.map(g => { const n = g.items.filter(it => isLit(conceptState(it))).length, c = cons(g.id);
    return `<section class="card"><div class="section-title"><h2>${tx(g.title)}</h2><span class="muted small">${n} ${esc(t('of'))} ${g.items.length}</span></div>${c ? `<p class="muted">${esc(L(c.name))}. ${esc(L(c.tip))}</p>` : ''}<div class="list">${g.items.map((it, i) => row(g, it, i)).join('')}</div></section>`; }).join('');
  return `<section class="stack"><h1>${esc(t('concepts_title'))}</h1><p class="muted" style="max-width:62ch">${esc(t('concepts_lead'))}</p></section>
  <div class="split"><div class="stick card">
    <div class="sky-wrap${sk.g ? ' zoom' : ''}"><canvas data-sky role="img" aria-label="${esc(`${t('concepts_title')}: ${cm.lit} ${t('of')} ${cm.total}`)}"></canvas></div>
    <div class="sky-chips" role="group" aria-label="${esc(LX('Constellations', 'Constellations'))}"><button data-action="sky" data-g="" aria-pressed="${!sk.g}">${esc(LX('Whole sky', 'Tout le ciel'))}</button>${concepts.groups.map(g => `<button data-action="sky" data-g="${g.id}" aria-pressed="${sk.g === g.id}">${esc(cons(g.id) ? L(cons(g.id).name) : L(g.title))}</button>`).join('')}</div>
    <div class="sky-key">${['lit', 'revise', 'pending', 'started', 'ready'].map(k => `<span><span class="star ${k}"><i></i></span>${esc(label[k])}</span>`).join('')}</div>
  </div><div class="stack" style="gap:44px">${groups}<p class="note">${tx(concepts.credit)}</p></div></div>`;
}
const freeKey = (c, it) => `${c.id}-${it.id}`;
const freeDone = (c, it) => { const r = state.progress.lessons[freeKey(c, it)]; return !!r && !r.off; };
function nextFree(now) {
  for (const c of (catalog?.courses || []).filter(x => x.kind === 'bonus'))
    for (const it of c.items || []) if (!it.optional && !freeDone(c, it) && it.from <= now) return { c, it };
  return null;
}
function vBonus(c) {
  const now = today(), d = (c.items || []).filter(it => freeDone(c, it)).length;
  const rows = (c.items || []).map(it => {
    const done = freeDone(c, it), ready = it.from <= now;
    return `<section class="card free ${done ? 'done' : ''}">
      <div class="row between"><h2>${tx(it.t)}</h2>${it.optional ? `<span class="pill plain">${esc(LX('Optional', 'Facultatif'))}</span>` : done ? `<span class="pill ok">${esc(LX('Done', 'Fait'))}</span>` : ready ? `<span class="pill info">${esc(LX('Ready', 'Disponible'))}</span>` : ''}</div>
      ${metaLine([esc(it.provider), esc(it.mins), esc(it.lang)])}
      <p><b>${esc(LX('You get:', 'Vous obtenez :'))}</b> ${tx(it.cred)}</p>
      <p class="muted">${esc(LX('From', 'À partir du'))} ${esc(fmtDate(it.from, false))}. ${tx(it.why)}</p>
      <div class="row"><a class="btn" href="${esc(it.url)}" target="_blank" rel="noopener">${esc(LX('Open the course', 'Ouvrir le cours'))}</a>${it.orbit ? `<a class="link" href="#${esc(it.orbit)}">${esc(LX('Prepare in Orbit', 'Préparer dans Orbit'))}</a>` : ''}</div>
      <label class="check"><input type="checkbox" data-action="free-done" data-k="${esc(freeKey(c, it))}" ${done ? 'checked' : ''}> ${esc(LX('Finished, badge or certificate earned', 'Terminé, badge ou certificat obtenu'))}</label></section>`;
  }).join('');
  return `<nav class="crumbs"><a href="#courses">${esc(t('tab_courses'))}</a></nav>
  <section class="card"><h1>${tx(c.title)}</h1><p>${tx(c.objective)}</p><p class="muted">${d} ${esc(t('of'))} ${(c.items || []).length} ${esc(LX('earned. Add each one to LinkedIn the day you get it.', 'obtenus. Ajoutez chacun à LinkedIn le jour où vous l’obtenez.'))}</p></section>${rows}`;
}

function vCourse(r) {
  const c = courseById(r.id);
  if (!c) return `<p class="empty">${esc(LX('This course is not in Orbit.', 'Ce cours n’est pas dans Orbit.'))} <a href="#courses">${esc(LX('See all courses', 'Voir tous les cours'))}</a></p>`;
  if (c.kind === 'bonus') return vBonus(c);
  const cc = content[c.id], st = courseStats(c), step = stepById(c.id), nl = nextLesson(c.id);
  const mods = c.modules.map((m, i) => {
    const unlocked = moduleUnlocked(c, i), ls = modLessons(cc, m.id), exId = `${c.id}-${m.id}`, ex = examRec(exId), hasExam = !!cc?.modules?.[m.id]?.exam;
    const lessonsHtml = ls.map((l, j) => { const done = lessonDone(l.id);
      return unlocked ? `<a class="item" href="#lesson-${esc(l.id)}"><span class="mark ${done ? 'done' : ''}">${done ? `<span class="vh">${esc(t('done'))}</span>` : j + 1}</span><span class="grow"><span class="t">${tx(l.title)}</span></span><span class="muted small">${l.minutes} ${esc(t('minutes'))}</span></a>`
        : `<div class="item"><span class="mark lock">${j + 1}</span><span class="grow"><span class="t muted" style="font-weight:400">${tx(l.title)}</span></span></div>`; }).join('');
    const ready = unlocked && ls.every(l => lessonDone(l.id));
    const examHtml = hasExam ? (ready
      ? `<a class="item" href="#exam-${exId}"><span class="mark ${ex?.passedAt ? 'done' : 'now'}"></span><span class="grow"><span class="t">${esc(t('module_exam'))}</span><span class="s">${ex ? `${esc(t('best'))} ${Math.round(ex.best * 100)}%` : esc(LX('Pass with 80%', 'À réussir avec 80 %'))}</span></span></a>`
      : `<div class="item"><span class="mark lock"></span><span class="grow"><span class="t muted" style="font-weight:400">${esc(t('module_exam'))}</span>${unlocked ? `<span class="s">${esc(LX('Opens when the lessons are done.', 'S’ouvre quand les leçons sont faites.'))} <a class="link" style="min-height:0;font-weight:500" href="#exam-${exId}">${esc(LX('Already know this? Take the exam now', 'Vous connaissez déjà ? Passer l’examen maintenant'))}</a></span>` : ''}</span></div>`) : '';
    const mast = masteryOf(c, m);
    return `<section class="card"><div class="section-title"><h2>${/^[A-Z]?\d+ · |^C\d/.test(L(m.title)) ? nodot(m.title, LX(': ', ' : ')) : `${i + 1}. ${tx(m.title)}`}</h2>${ex?.passedAt ? `<span class="pill good">${esc(t('passed'))}</span>` : !unlocked && ls.length ? `<span class="pill plain">${esc(t('locked'))}</span>` : ''}</div>
      ${m.pairs ? `<p class="small muted">${esc(LX('Study with', 'À étudier avec'))} ${nodot(m.pairs)}</p>` : ''}
      ${mast == null || !ls.some(l => lessonDone(l.id)) ? '' : `<div class="row small"><span class="mastery" aria-hidden="true">${[0, 1, 2, 3].map(k => `<i class="${k < mast + (mast > 0 ? 1 : 0) ? 'f' : ''}"></i>`).join('')}</span><span class="muted">${esc(L(MASTERY[mast]))}</span></div>`}
      ${ls.length ? `<div class="list">${lessonsHtml}${examHtml}</div>` : ''}</section>`;
  }).join('');
  const allMods = c.modules.every(m => examPassed(`${c.id}-${m.id}`)), fin = cc?.final, finRec = examRec(`${c.id}-final`);
  return `
  <nav class="crumbs"><a href="#courses">${esc(t('tab_courses'))}</a></nav>
  <section class="card"><h1>${tx(c.title)}</h1>
    ${metaLine([esc(c.code), step ? `${esc(L(LANES[laneOf(step)]))}, ${esc(t('step').toLowerCase())} ${esc(step.n.replace(/^0/, ''))}` : '', step?.h ? `${fmtH(step.h)} h` : '', st.total ? (st.done ? `${st.done} ${esc(t('of'))} ${st.total} ${esc(t('lessons'))}` : `${st.total} ${esc(t('lessons'))}`) : ''])}
    <p style="font-size:18px">${tx(sheetOf(c.id).desc || c.objective)}</p>
    ${st.done ? `<div class="bar" aria-hidden="true"><i style="width:${Math.round(st.done / st.total * 100)}%"></i></div>` : ''}
    ${nl ? `<div><a class="btn primary" href="#lesson-${esc(nl.lesson.id)}">${esc(st.done ? LX('Continue', 'Continuer') : LX('Start the first lesson', 'Commencer la première leçon'))}</a></div>` : ''}
    ${!st.total ? `<p class="replan">${esc(LX('Orbit’s own lessons for this course are on the way. The modules below follow the real course, which you can already open.', 'Les leçons Orbit de ce cours arrivent. Les modules ci-dessous suivent le vrai cours, que vous pouvez déjà ouvrir.'))}</p>` : ''}
  </section>
  ${registry.courseHead?.(c) || ''}
  ${mods}
  ${fin || (cc?.mocks || []).length ? `<section class="card"><h2>${esc(t('final_exam'))}</h2>
    ${fin ? (allMods ? `<div class="row"><a class="btn primary" href="#exam-${c.id}-final">${esc(finRec ? t('retake') : t('take_exam'))}</a>${courseDone(c.id) && finRec?.passedAt ? `<a class="btn" href="#cert-${c.id}">${esc(t('cert_ready'))}</a>` : ''}</div>${cc.practical ? registry.practicalRow?.(c, cc.practical) || '' : ''}${registry.proofRow?.(c) || ''}` : `<p class="muted">${esc(t('unlock_final'))}</p>`) : ''}
    ${(cc?.mocks || []).length ? `<div class="list">${cc.mocks.map(mk => `<a class="item" href="#exam-${c.id}-${mk.id}"><span class="grow"><span class="t">${tx(mk.title)}</span><span class="s"><span class="sp">${mk.questions.length} questions</span>${mk.limit ? `<span>${mk.limit} ${esc(t('minutes'))}</span>` : ''}</span></span></a>`).join('')}</div>` : ''}</section>` : ''}
  <section class="card"><h2>${esc(LX('The real course', 'Le vrai cours'))}</h2><dl class="facts"><div><dt>${esc(LX('Study it at', 'À suivre sur'))}</dt><dd>${realLink(c)}</dd></div><div><dt>${esc(t('certificate'))}</dt><dd>${tx(c.real?.cert)}</dd></div></dl><p class="note">${esc(t('honour'))}</p></section>`;
}

function qHTML(key, q, mode, chosen, reveal) {
  // mode: 'instant' shows feedback as soon as chosen; 'exam' only marks selection; 'result' shows all.
  const showFb = (mode === 'instant' && chosen != null) || mode === 'result';
  if (q.type === 'num' || q.type === 'short') {
    const ok = isRight(q, chosen), ans = q.type === 'num' ? (q.show ?? String(q.answer)) : L(q.model || q.accept[0]);
    return `<div class="q" data-qwrap="${esc(key)}"><div class="qtext">${md(q.q)}</div><label class="field typed"><span class="muted">${esc(t('your_answer'))}</span><input type="text" ${q.type === 'num' ? 'inputmode="decimal"' : ''} autocomplete="off" autocapitalize="off" spellcheck="false" data-action="type-ans" data-key="${esc(key)}" value="${esc(chosen ?? '')}" ${showFb ? 'disabled' : ''}></label>
      ${showFb ? `<div class="why ${ok ? 'good' : 'bad'}"><b>${esc(ok ? t('correct') : t('incorrect'))}</b>${ok ? '' : `<p>${esc(LX('Answer:', 'Réponse :'))} ${ms(esc(ans))}</p>`}${md(q.why)}</div>` : ''}</div>`;
  }
  const opts = (q.options || []).map((o, i) => {
    let cls = '';
    if (showFb) { if (i === q.answer) cls = 'right'; else if (i === chosen) cls = 'wrong'; } else if (i === chosen) cls = 'sel';
    return `<button class="opt ${cls}" data-action="pick" data-key="${esc(key)}" data-i="${i}" ${showFb ? 'disabled' : ''}><span class="k">${'ABCDEFG'[i]}</span><span>${txc(o)}</span></button>`;
  }).join('');
  const fb = showFb ? `<div class="why ${chosen === q.answer ? 'good' : 'bad'}"><b>${esc(chosen === q.answer ? t('correct') : t('incorrect'))}</b>${md(q.why)}</div>` : '';
  return `<div class="q" data-qwrap="${esc(key)}"><div class="qtext">${md(q.q)}</div><div class="opts">${opts}</div>${fb}</div>`;
}
function practiceHTML(key, p) {
  if (p.options) return qHTML(key, p, 'instant', ui.answers[key]);
  const st = ui.practice[key] || {};
  return `<div class="q" data-qwrap="${esc(key)}"><div class="qtext">${md(p.q)}</div>
    <label class="field"><span class="muted">${esc(t('your_answer'))}</span><textarea data-key="${esc(key)}" data-action="practice-text">${esc(st.text || '')}</textarea></label>
    ${st.open ? `<div class="why"><b>${lang() === 'fr' ? 'Réponse' : 'Answer'}</b>${md(p.a)}${p.why ? md(p.why) : ''}</div>
      <div class="row"><button class="btn small ${st.self === 'y' ? 'primary' : ''}" data-action="self" data-key="${esc(key)}" data-v="y">${esc(t('got_it'))}</button><button class="btn small ${st.self === 'n' ? 'primary' : ''}" data-action="self" data-key="${esc(key)}" data-v="n">${esc(t('missed_it'))}</button></div>`
      : `<button class="btn small" data-action="reveal" data-key="${esc(key)}">${esc(t('show_answer'))}</button>`}
  </div>`;
}
function vLesson(r) {
  const f = findLesson(r.id);
  if (!f) return `<p class="empty">${esc(LX('This lesson is not written yet.', 'Cette leçon n’est pas encore écrite.'))} <a href="#courses">${esc(LX('See all courses', 'Voir tous les cours'))}</a></p>`;
  const { course: c, module: m, lesson: l, index, list } = f;
  if (!moduleUnlocked(c, c.modules.indexOf(m))) return `<nav class="crumbs"><a href="#course-${c.id}">${esc(c.code)}</a></nav><section class="card"><h1>${tx(l.title)}</h1><p>${esc(courseLocked(c.id) ? LX('This course opens after its prerequisites. The course page shows what is missing.', 'Ce cours s’ouvre après ses prérequis. La page du cours montre ce qui manque.') : t('pass_prev'))}</p><div><a class="btn primary" href="#course-${c.id}">${esc(t('back_course'))}</a></div></section>`;
  const levels = ['easy', 'medium', 'hard'], quizAnswered = (l.quiz || []).every(q => ui.answers[`${l.id}-${q.id}`] != null);
  const rec = state.progress.lessons[l.id], nextL = list[index + 1], dp = l.deep || {};
  const block = (h, body) => `<section class="block"><h2 class="label">${esc(h)}</h2>${body}</section>`;
  return `<div class="readbar" aria-hidden="true"></div>
  <nav class="crumbs"><a href="#course-${c.id}">${esc(c.code)}</a><span>${nodot(m.title, LX(': ', ' : '))}</span></nav>
  <article class="card lesson">
    <header><h1>${tx(l.title)}</h1>${metaLine([`${esc(t('lesson'))} ${index + 1} ${esc(t('of_total'))} ${list.length}`, `${l.minutes} ${esc(t('minutes'))}`, rec ? `<span class="pill good">${esc(LX('Finished', 'Terminée'))}, ${Math.round((rec.score || 0) * 100)}%</span>` : ''])}${l.pairs ? `<p class="small muted">${esc(LX('Study with', 'À étudier avec'))} ${nodot(l.pairs)}</p>` : ''}${frNote(l.core)}</header>
    ${dp.goals ? `<section class="goals"><h2 class="label">${esc(LX('After this lesson you can', 'Après cette leçon, vous saurez'))}</h2><ul class="plain">${dp.goals.map(g => `<li>${inline(L(g))}</li>`).join('')}</ul>${dp.before ? `<p class="small muted">${esc(LX('You need:', 'Il vous faut :'))} ${dp.before.map(b => { const x = findLesson(b); return x ? `<a href="#lesson-${b}">${tx(x.lesson.title)}</a>` : ''; }).filter(Boolean).join(', ')}</p>` : ''}</section>` : ''}
    <div class="hook prose">${md(l.hook)}</div>
    ${block(t('core'), `<div class="prose">${md(l.core)}</div>`)}
    ${sceneHTML(l)}
    ${(dp.detail || []).map(d => block(L(d.h), `<div class="prose">${md(d.b)}</div>`)).join('')}
    ${block(t('analogy'), `<div class="analogy prose">${md(l.analogy)}</div>`)}
    ${block(t('example'), `<div class="prose">${md(l.example)}</div>`)}
    ${dp.run ? block(LX('Run it yourself', 'Lancez-le vous-même'), `<p class="muted">${inline(L(dp.run.t))}</p><div data-run="${esc(l.id)}"></div>${/^\s*--/.test(dp.run.code) ? `<p class="note">${esc(LX('The hotel and its guests are invented. Every run starts from a fresh copy, so you can change or delete anything.', 'L’hôtel et ses clients sont inventés. Chaque lancement repart d’une copie neuve : vous pouvez tout changer ou supprimer.'))}</p>` : dp.run.code.includes('data/') ? `<p class="note">${esc(LX('The files in data/ are invented practice data.', 'Les fichiers de data/ sont des données d’entraînement inventées.'))}</p>` : ''}`) : ''}
    ${dp.terms ? block(LX('Words to know', 'Mots à connaître'), `<dl class="terms">${dp.terms.map(x => `<div><dt>${inline(L(x.t))}</dt><dd>${inline(L(x.d))}</dd></div>`).join('')}</dl>`) : ''}
    ${dp.uses ? block(LX('Where you will use it', 'Où vous l’utiliserez'), `<ul class="plain">${dp.uses.map(x => `<li>${inline(L(x))}</li>`).join('')}</ul>`) : ''}
    ${dp.mistakes ? block(LX('Common mistakes', 'Erreurs fréquentes'), `<div class="miss">${dp.mistakes.map(x => `<div><p><b>${inline(L(x.w))}</b></p><p>${inline(L(x.r))}</p></div>`).join('')}</div>`) : ''}
    ${block(t('practice'), `<div class="work">${(l.practice || []).map((p, i) => `<div class="stack"><span class="lvl">${esc(t(p.level || levels[i]))}</span>${practiceHTML(`${l.id}-p${i}`, p)}</div>`).join('')}</div>`)}
    ${dp.indep ? block(LX('On your own', 'En autonomie'), `<p class="muted">${esc(LX('No choices here. Do it first, then open the answer.', 'Pas de choix ici. Faites-le d’abord, puis ouvrez la réponse.'))}</p><ol class="indep">${dp.indep.map(x => `<li><div class="prose">${md(x.q)}</div><details class="ed-inp"><summary>${esc(LX('Check your answer', 'Vérifier votre réponse'))}</summary><div class="why prose">${md(x.a)}</div></details></li>`).join('')}</ol>${dp.task ? `<p><a class="btn" href="#task-${esc(dp.task)}">${esc(LX('Do the graded exercise', 'Faire l’exercice noté'))}</a></p>` : ''}`) : ''}
    ${dp.adv ? `<details class="panel"><summary>${esc(LX('Go deeper', 'Pour aller plus loin'))}</summary><div class="prose" style="padding-top:8px">${md(dp.adv)}</div></details>` : ''}
    ${teachHTML(l)}
    ${dp.recap ? recapHTML(l) : ''}
    <section class="panel"><h2 class="label">${esc(t('quiz'))}</h2><p class="muted">${esc(LX('Four questions. They come back in Review so you keep what you learn.', 'Quatre questions. Elles reviennent en Révision pour que vous reteniez ce que vous apprenez.'))}</p>
      <div class="work">${(l.quiz || []).map(q => qHTML(`${l.id}-${q.id}`, q, 'instant', ui.answers[`${l.id}-${q.id}`])).join('')}</div>
      <button class="btn primary block" data-action="finish-lesson" data-id="${esc(l.id)}" ${quizAnswered ? '' : 'disabled'}>${esc(rec ? t('finish_lesson') : LX('Finish and light the lamp', 'Terminer et allumer la lampe'))}</button>
      ${quizAnswered ? '' : `<p class="note">${esc(t('answer_all'))}</p>`}</section>
    ${tutorHTML(l)}
    ${nextL ? `<div class="list"><a class="item" href="#lesson-${esc(nextL.id)}"><span class="grow"><span class="s">${esc(t('next_lesson'))}</span><span class="t">${tx(nextL.title)}</span></span></a></div>` : `<a class="link" href="#course-${c.id}">${esc(t('back_course'))}</a>`}
  </article>`;
}

// revision sheet of one lesson: recap, formulas, flashcards, a real video when there is one
function recapHTML(l) { const d = l.deep || {}; return `<section class="recap" id="recap-${esc(l.id)}"><h2 class="label">${esc(LX('Revision sheet', 'Fiche de révision'))}</h2><ul class="plain">${d.recap.map(x => `<li>${inline(L(x))}</li>`).join('')}</ul>
    ${d.cards ? `<div class="cards">${d.cards.map(c => `<details><summary>${inline(L(c.f))}</summary><p>${inline(L(c.b))}</p></details>`).join('')}</div>` : ''}
    ${(d.links || []).length ? `<div class="list">${d.links.map(v => `<a class="item" href="${esc(v.u)}" target="_blank" rel="noopener"><span class="grow"><span class="t">${esc(L(v.n))}</span><span class="s">${esc(L(v.s))}</span></span></a>`).join('')}</div>` : ''}</section>`; }
function examDef(examId) {
  const [cid, ...rest] = examId.split('-'); const key = rest.join('-');
  const c = courseById(cid), cc = content[cid];
  if (!c || !cc) return null;
  if (key === 'final' && cc.final) return { c, title: T(`${c.code} final exam`, `Examen final ${c.code}`), questions: cc.final.questions, limit: cc.final.limit, kind: 'final' };
  const mk = (cc.mocks || []).find(x => x.id === key);
  if (key === 'mock') { const pool = c.modules.flatMap(m => (cc.modules?.[m.id]?.exam?.questions || []).map(q => ({ ...q, key: `${cid}-${m.id}-${q.id}` }))); const n = Math.min(40, pool.length); return pool.length ? { c, title: T(`${c.code} mock exam`, `Examen blanc ${c.code}`), questions: pool, count: n, limit: Math.round(n * 1.5), kind: 'mock', draw: n } : null; }
  if (mk) return { c, title: mk.title, questions: mk.questions, limit: mk.limit, kind: 'mock' };
  const m = c.modules.find(x => x.id === key);
  if (m && cc.modules?.[key]?.exam) return { c, m, title: T(`Exam: ${m.title.en.replace(/^[A-Z]\d+ · /, '')}`, `Examen : ${(m.title.fr || m.title.en).replace(/^[A-Z]\d+ · /, '')}`), questions: cc.modules[key].exam.questions, limit: cc.modules[key].exam.limit, kind: 'module' };
  return null;
}
function vExam(r) {
  const d = examDef(r.id);
  if (!d) return `<p class="empty">${esc(LX('This exam is not written yet.', 'Cet examen n’est pas encore écrit.'))}</p>`;
  const ex = ui.exam && ui.exam.id === r.id ? ui.exam : null, rec = examRec(r.id);
  const head = `<nav class="crumbs"><a href="#course-${d.c.id}">${esc(d.c.code)}</a></nav>`;
  if (!ex) return `${head}<section class="card"><h1>${tx(d.title)}</h1>
      <p style="font-size:18px">${d.count || d.questions.length} ${esc(LX(`questions. Pass with ${Math.round(passMark(d.kind) * 100)}%. You can retake it.`, `questions. Il faut ${Math.round(passMark(d.kind) * 100)} %. Vous pouvez le repasser.`))}</p>
      ${metaLine([d.limit ? `${esc(t('time_limit'))} ${d.limit} ${esc(t('minutes'))}` : esc(LX('No time limit', 'Sans limite de temps')), rec ? `${esc(t('best'))} ${Math.round(rec.best * 100)}%` : '', rec?.passedAt ? `${esc(t('passed_on'))} ${esc(fmtDate(rec.passedAt.slice(0, 10)))}` : ''])}
      <div><button class="btn primary" data-action="exam-start" data-id="${esc(r.id)}">${esc(rec ? t('retake') : t('start_exam'))}</button></div></section>`;
  if (ex.result) {
    const res = ex.result, ok = res.score >= passMark(d.kind);
    const redo = [...new Set(ex.qs.filter((q, i) => !isRight(q, ex.answers[i]) && q.lesson).map(q => q.lesson))].map(id => findLesson(id)).filter(Boolean);
    return `${head}<section class="card"><h1>${esc(ok ? LX('Passed', 'Réussi') : LX('Not yet', 'Pas encore'))}</h1><p class="score">${Math.round(res.score * 100)}%</p>
      <p>${esc(ok ? (d.kind === 'final' ? (courseDone(d.c.id) ? LX('Your Orbit certificate is ready.', 'Votre certificat Orbit est prêt.') : LX('The theory part is passed. The practical work is still to do before the certificate. The course page shows it.', 'La partie théorique est réussie. Il reste le travail pratique avant le certificat. La page du cours le montre.')) : d.kind === 'module' ? t('exam_pass') : LX('Well done.', 'Bravo.')) : LX(`You need ${Math.round(passMark(d.kind) * 100)}%. Go back to these lessons, then try again:`, `Il faut ${Math.round(passMark(d.kind) * 100)} %. Revenez à ces leçons, puis réessayez :`))}</p>
      ${!ok && redo.length ? `<div class="list">${redo.map(f => `<a class="item" href="#lesson-${esc(f.lesson.id)}"><span class="grow"><span class="t">${tx(f.lesson.title)}</span></span></a>`).join('')}</div>` : ''}
      <div class="row">${ok && d.kind === 'final' && courseDone(d.c.id) ? `<a class="btn primary" href="#cert-${d.c.id}">${esc(t('cert_ready'))}</a>` : `<a class="btn primary" href="#course-${d.c.id}">${esc(t('back_course'))}</a>`}<button class="btn" data-action="exam-start" data-id="${esc(r.id)}">${esc(t('retake'))}</button></div></section>
      <section class="card"><h2>${esc(t('review_answers'))}</h2><div class="work">${ex.qs.map((q, i) => qHTML(`exam-${i}`, q, 'result', ex.answers[i])).join('')}</div></section>`;
  }
  const i = ex.idx, q = ex.qs[i], open = ex.answers.filter(a => a == null || a === '').length;
  return `${head}<section class="card" style="gap:22px">
    <div class="row between"><span class="muted">${esc(LX('Question', 'Question'))} ${i + 1} ${esc(t('of'))} ${ex.qs.length}</span>${ex.limit ? `<span class="timer" id="exam-timer"></span>` : ''}</div>
    <div class="progress-dots" aria-hidden="true">${ex.qs.map((_, k) => `<i class="${ex.answers[k] != null ? 'a' : ''} ${k === i ? 'c' : ''}"></i>`).join('')}</div>
    ${qHTML(`exam-${i}`, q, 'exam', ex.answers[i])}
    <div class="row between">
      <button class="btn" data-action="exam-prev" ${i === 0 ? 'disabled' : ''}>${esc(t('prev_q'))}</button>
      ${i < ex.qs.length - 1 ? `<button class="btn primary" data-action="exam-next">${esc(t('next_q'))}</button>` : `<button class="btn primary" data-action="exam-submit" ${open ? 'disabled' : ''}>${esc(t('submit_exam'))}</button>`}
    </div>${i === ex.qs.length - 1 && open ? `<p class="note">${esc(LX(`${open} still to answer.`, `Encore ${open} à répondre.`))}</p>` : ''}</section>`;
}

const ivlOf = r => r ? (r.ivl != null ? r.ivl : (r.box != null ? REVIEW_STEPS[r.box] : 0)) : 0;
function nextIvl(r, g) { const i = ivlOf(r); return g === 'again' ? 1 : g === 'hard' ? Math.max(1, Math.round(i * 1.2) || 1) : g === 'good' ? Math.max(3, Math.round(i * 2.5)) : Math.max(5, Math.round(i * 3.5)); }
function vReview() {
  const mist = Object.entries(state.activity.mistakes || {}).filter(([, m]) => !m.fixed).map(([k]) => k);
  if (!ui.review) ui.review = { mode: 'due', queue: dueReviews().slice(0, 20), i: 0, chosen: null, right: 0, graded: false };
  const rv = ui.review;
  const live = rv.queue.filter(k => questionById(k));
  const head = `<section class="stack"><h1>${esc(t('review_title'))}</h1><p class="muted">${esc(LX('Say how easy each answer felt and Orbit decides when to ask again. Misses wait in Mistakes.', 'Dites si la réponse était facile et Orbit décide quand reposer la question. Les erreurs attendent dans Erreurs.'))}</p>
    <div class="seg" role="group"><button data-action="rv-mode" data-v="due" aria-pressed="${rv.mode === 'due'}">${esc(lang() === 'fr' ? 'À réviser' : 'Due')} (${dueReviews().length})</button><button data-action="rv-mode" data-v="mistakes" aria-pressed="${rv.mode === 'mistakes'}">${esc(lang() === 'fr' ? 'Erreurs' : 'Mistakes')} (${mist.length})</button></div></section>`;
  const sheets = Object.keys(state.progress.lessons).filter(lessonDone).map(findLesson).filter(f => f?.lesson.deep?.recap), sheetList = sheets.length ? `<section class="card"><h2>${esc(LX('Revision sheets', 'Fiches de révision'))}</h2><p class="muted">${esc(LX('The short version of every lesson you finished.', 'La version courte de chaque leçon terminée.'))}</p>${sheets.map(f => `<details class="ed-inp" style="border-top:1px solid var(--line)"><summary><span style="color:var(--ink);font-weight:600">${tx(f.lesson.title)}</span></summary>${recapHTML(f.lesson)}</details>`).join('')}</section>` : '';
  const weakL = window.Orbit.weak ? window.Orbit.weak(5) : [], weakList = weakL.length ? `<section class="card"><div class="section-title"><h2>${esc(LX('Weak areas', 'Points faibles'))}</h2><a class="link" href="#ex-topics">${esc(LX('Practise a topic', 'Travailler un sujet'))}</a></div><div class="list">${weakL.map(x => `<a class="item" href="#lesson-${x.f.lesson.id}"><span class="grow"><span class="t">${tx(x.f.lesson.title)}</span><span class="s">${esc(window.Orbit.whyWeak(x))}</span></span></a>`).join('')}</div></section>` : '';
  const foot = weakList + sheetList;
  if (!live.length) return `${head}<p class="empty">${esc(rv.mode === 'due' ? t('nothing_due') : (lang() === 'fr' ? 'Aucune erreur en attente. Bien joué.' : 'No open mistakes. Well done.'))}</p>${foot}`;
  if (rv.i >= live.length) return `${head}<section class="card"><h2>${esc(t('review_done'))}</h2><p><span class="score">${rv.right}/${live.length}</span></p><a class="btn primary" href="#today">${esc(t('nav_today'))}</a></section>${foot}`;
  const key = live[rv.i], { q, lesson } = questionById(key);
  const ok = isRight(q, rv.chosen), r = state.activity.reviews[key];
  const grades = ['hard', 'good', 'easy'].map(g => `<button class="btn" data-action="rv-grade" data-g="${g}">${esc({ hard: lang() === 'fr' ? 'Difficile' : 'Hard', good: lang() === 'fr' ? 'Bien' : 'Good', easy: lang() === 'fr' ? 'Facile' : 'Easy' }[g])}<small>${nextIvl(r, g)} ${esc(nextIvl(r, g) === 1 ? t('day') : t('days'))}</small></button>`).join('');
  return `${head}<section class="card">
    ${metaLine([`${rv.i + 1} ${esc(t('of'))} ${live.length}`, tx(lesson.title)])}
    ${qHTML('review', q, 'instant', rv.chosen)}
    ${rv.chosen == null ? '' : ok && rv.mode === 'due' && !rv.graded ? `<div class="grade" style="grid-template-columns:repeat(3,1fr)">${grades}</div>` : `<button class="btn primary block" data-action="review-next">${esc(t('next'))}</button>`}
  </section>`;
}

function weekLogged(mon, kind) { const end = addDays(mon, 6); const ok = l => kind === 'course' ? !!logLane(l) : kind === 'eve' ? (!l.del && l.k === 'eve') : logLane(l) === kind; return Object.values(state.activity.logs).filter(l => ok(l) && l.d >= mon && l.d <= end).reduce((a, l) => a + (+l.m || 0), 0) / 60; }
function weekPlanned(mon, kind = 'course') { let m = 0; for (let i = 0; i < 7; i++) { const d = addDays(mon, i); m += kind === 'course' ? laneMin(d, 'main') + laneMin(d, 'side') : laneMin(d, kind); } return m / 60; }
function vProgress() {
  const now = today(), mon = mondayOf(now);
  const lessons = lampCount();
  const exams = Object.values(state.progress.exams).filter(e => e.passedAt).length;
  const total = Object.values(state.activity.logs).filter(l => !l.del).reduce((a, l) => a + (+l.m || 0), 0) / 60;
  // 12-week chart
  const w0 = mondayOf(baseDate()), from = [addDays(mon, -56), w0].sort()[1], weeks = [];
  for (let k = 0; k < 12; k++) { const m = addDays(from, 7 * k); weeks.push({ m, p: weekPlanned(m), a: weekLogged(m, 'course') }); }
  const max = Math.max(4, ...weeks.map(w => Math.max(w.p, w.a)));
  const W = Math.max(320, Math.min(720, window.innerWidth - (window.innerWidth >= 900 ? 292 : 36))), H = 190, bw = (W - 30) / 12;
  const Y = v => H - 26 - (H - 44) * (v / max);
  const bars = weeks.map((w, k) => { const x = 30 + k * bw, q = Math.min(26, bw * .62), cx = x + bw / 2; return `<rect class="p" x="${(cx - q / 2).toFixed(1)}" y="${Y(w.p).toFixed(1)}" width="${q.toFixed(1)}" height="${(H - 26 - Y(w.p)).toFixed(1)}" rx="4"/>${w.a ? `<rect class="a" x="${(cx - q / 2).toFixed(1)}" y="${Y(w.a).toFixed(1)}" width="${q.toFixed(1)}" height="${(H - 26 - Y(w.a)).toFixed(1)}" rx="4"/>` : ''}${k % 4 === 0 ? `<text x="${(cx - q / 2).toFixed(1)}" y="${H - 6}">${esc(fmtDate(w.m, false))}</text>` : ''}`; }).join('');
  const gridY = [0, Math.round(max / 2), Math.round(max)].map(v => `<line class="g" x1="30" x2="${W}" y1="${Y(v)}" y2="${Y(v)}"/><text x="22" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('');
  const logs = Object.entries(state.activity.logs).filter(([, l]) => !l.del).sort((a, b) => (b[1].d + b[1].at).localeCompare(a[1].d + a[1].at)).slice(0, 10);
  const itemName = l => { const s = (l.k === 'eve' && EVENING.find(x => x.id === l.s)) || STEPS.find(x => x.id === l.s) || EVENING.find(x => x.id === l.s); return s ? L(s.t) : l.s; };
  const kindShort = l => { const k = logLane(l) || 'eve'; return t(k === 'main' ? 'main_short' : k === 'side' ? 'side_short' : 'eve_short'); };
  const cm = conceptCounts();
  const certs = (catalog?.courses || []).filter(c => examPassed(`${c.id}-final`) && courseDone(c.id));
  const none = !weeks.some(w => w.a);
  return `
  <section class="stack"><h1>${esc(t('progress_title'))}</h1></section>
  <section class="grid2 grid4">
    <div class="stat"><b>${lessons}</b><span>${esc(LX('lamps lit', 'lampes allumées'))}</span></div>
    <a class="stat" href="#concepts"><b>${cm ? cm.lit : 0}</b><span>${esc(LX('of 64 stars', 'étoiles sur 64'))}</span></a>
    <div class="stat"><b>${exams}</b><span>${esc(t('exams_passed').toLowerCase())}</span></div>
    <div class="stat"><b>${fmtH(total)} h</b><span>${esc(LX('studied in total', 'étudiées au total'))}</span></div>
  </section>
  <section class="card chart"><div class="section-title"><h2>${esc(t('weekly_hours'))}</h2><span class="muted small">${esc(LX('AI path and business', 'Parcours IA et business'))}</span></div>
    ${none ? `<p class="muted">${esc(LX('Log a study session and your hours show up here next to the plan.', 'Enregistrez une séance et vos heures s’affichent ici, à côté du plan.'))}</p>` : ''}
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t('weekly_hours'))}">${gridY}${bars}</svg>
    <div class="legend"><span><i style="background:var(--line)"></i>${esc(t('planned'))}</span><span><i style="background:var(--lamp)"></i>${esc(LX('Studied', 'Étudié'))}</span></div></section>
  <section class="card"><h2>${esc(t('weekly_title'))}</h2><p class="muted">${esc(`${LX('This week:', 'Cette semaine :')} ${fmtH(weekLogged(mon, 'course'))}${weekPlanned(mon) ? ` ${t('of')} ${fmtH(weekPlanned(mon))}` : ''} h. ${LX('Days in a row:', 'Jours d’affilée :')} ${streak()}.`)}</p><div><a class="btn" href="#weekly">${esc(t('sunday_open'))}</a></div></section>
  <section class="card"><div class="section-title"><h2>${esc(t('recent_logs'))}</h2><button class="btn small" data-action="log">${esc(t('log_time'))}</button></div>
    ${logs.length ? `<div class="list">${logs.map(([id, l]) => `<div class="item"><span class="when">${esc(fmtDate(l.d, false))}</span><span class="grow"><span class="t">${esc(itemName(l))}</span><span class="s">${l.m} ${esc(t('minutes'))}, ${esc(kindShort(l))}</span></span><button class="link" data-action="del-log" data-id="${esc(id)}">${esc(t('delete'))}</button></div>`).join('')}</div>` : `<p class="muted">${esc(t('no_logs'))}</p>`}
  </section>
  <section class="card"><h2>${esc(t('certs'))}</h2>${certs.length ? `<div class="list">${certs.map(c => `<a class="item" href="#cert-${c.id}"><span class="grow"><span class="t">${tx(c.title)}</span><span class="s">${esc(c.code)}</span></span></a>`).join('')}</div>` : `<p class="muted">${esc(LX('Pass a course’s final exam and its certificate appears here.', 'Réussissez l’examen final d’un cours et son certificat apparaît ici.'))}</p>`}</section>`;
}

function vWeekly() {
  const now = today(), mon = mondayOf(now);
  const rec = state.progress.weekly[mon] || {};
  if (!ui.weeklyDraft || ui.weeklyDraft.mon !== mon) ui.weeklyDraft = { mon, ...clone(rec) };
  const w = ui.weeklyDraft;
  const pos = position('main'), sp = position('side');
  const lessonsWk = Object.values(state.progress.lessons).filter(x => { const d = ymd(new Date(x.at)); return d >= mon && d <= addDays(mon, 6); }).length;
  const past = Object.entries(state.progress.weekly).filter(([k]) => k !== mon).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 4);
  const box = (k, label) => `<label class="check"><input type="checkbox" data-action="wk-check" data-k="${k}" ${w[k] ? 'checked' : ''}> ${esc(label)}</label>`;
  return `
  <nav class="crumbs"><a href="#progress">${esc(t('tab_progress'))}</a></nav>
  <section class="stack"><h1>${esc(t('weekly_title'))}</h1><p class="muted">${esc(t('week_of'))} <span class="mono">${esc(fmtDate(mon))}</span></p></section>
  <div class="grid2">
    <div class="card"><div class="stat"><b>${fmtH(weekLogged(mon, 'course'))}<span class="small muted"> / ${fmtH(weekPlanned(mon))} h</span></b><span>${esc(t('both_lanes'))}</span></div></div>
    <div class="card"><div class="stat"><b>${lessonsWk}</b><span>${esc(t('lessons_done'))}</span></div></div>
  </div>
  <section class="card"><div class="list"><div class="item"><span class="grow"><span class="s">${esc(L(LANES.main))} · <span class="mono">${fmtH(weekLogged(mon, 'main'))} / ${fmtH(weekPlanned(mon, 'main'))} h</span></span><span class="t">${esc(t('step'))} ${pos.cur.n} · ${esc(L(pos.cur.t))}</span></span>${pill(pos.status)}</div>
    <div class="item"><span class="grow"><span class="s">${esc(L(LANES.side))} · <span class="mono">${fmtH(weekLogged(mon, 'side'))} / ${fmtH(weekPlanned(mon, 'side'))} h</span></span><span class="t">${esc(t('step'))} ${sp.cur.n} · ${esc(L(sp.cur.t))}</span></span>${pill(sp.status)}</div></div></section>
  <section class="card">
    ${box('pitch', t('w_pitch'))}${box('bzwtp', t('w_bzwtp'))}${box('slots', t('w_slots'))}
    <label class="field" for="wk-fin">${esc(t('w_finished'))}<textarea id="wk-fin" data-action="wk-text" data-k="finished">${esc(w.finished || '')}</textarea></label>
    <label class="field" for="wk-slip">${esc(t('w_slipped'))}<textarea id="wk-slip" data-action="wk-text" data-k="slipped">${esc(w.slipped || '')}</textarea></label>
    <label class="field" for="wk-focus">${esc(t('w_focus'))}<textarea id="wk-focus" data-action="wk-text" data-k="focus">${esc(w.focus || '')}</textarea></label>
    <button class="btn primary block" data-action="wk-save">${esc(t('save_review'))}</button>
    ${rec.savedAt ? `<p class="note">${esc(t('saved'))} · ${esc(new Date(rec.savedAt).toLocaleString(lang() === 'fr' ? 'fr-FR' : 'en-GB'))}</p>` : ''}
  </section>
  ${past.length ? `<section class="card"><h2>${esc(t('past_reviews'))}</h2>${past.map(([k, v]) => `<details><summary>${esc(fmtDate(k))}</summary><div class="prose small">${v.finished ? `<p><b>${esc(t('w_finished'))}</b><br>${esc(v.finished)}</p>` : ''}${v.slipped ? `<p><b>${esc(t('w_slipped'))}</b><br>${esc(v.slipped)}</p>` : ''}${v.focus ? `<p><b>${esc(t('w_focus'))}</b><br>${esc(v.focus)}</p>` : ''}</div></details>`).join('')}</section>` : ''}`;
}

function vSettings() {
  if (!ui.slotsDraft) ui.slotsDraft = clone(state.settings.slots);
  const sd = ui.slotsDraft;
  const sum = k => DAYS.reduce((a, d) => a + (sd[d] || []).filter(s => s.k === k).reduce((x, s) => x + (+s.m || 0), 0), 0) / 60;
  const dayName = d => pd(addDays('2026-11-16', DAYS.indexOf(d))).toLocaleDateString(lang() === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'long' });
  const days = DAYS.map(d => `<div class="day"><div class="row between"><b style="text-transform:capitalize">${esc(dayName(d))}</b><button class="link" data-action="slot-add" data-d="${d}">+ ${esc(t('add_slot'))}</button></div>
    ${(sd[d] || []).length ? (sd[d] || []).map((s, i) => `<div class="slot">
      <select aria-label="${esc(t('kind'))}" data-action="slot-edit" data-d="${d}" data-i="${i}" data-f="k">${KINDS.map(k => `<option value="${k}" ${s.k === k ? 'selected' : ''}>${esc(t(k))}</option>`).join('')}</select>
      <input type="time" aria-label="${esc(t('time'))}" value="${esc(s.t)}" data-action="slot-edit" data-d="${d}" data-i="${i}" data-f="t">
      <input type="number" min="15" max="600" step="15" aria-label="${esc(t('length'))}" value="${esc(s.m)}" data-action="slot-edit" data-d="${d}" data-i="${i}" data-f="m">
      <button class="x" aria-label="${esc(t('delete'))}" data-action="slot-del" data-d="${d}" data-i="${i}">×</button></div>`).join('') : `<p class="small muted">${esc(t('rest'))}</p>`}</div>`).join('');
  return `
  <section class="stack"><h1>${esc(t('settings'))}</h1></section>
  <section class="card"><h2>${esc(LX('Appearance', 'Apparence'))}</h2><p class="muted">${esc(LX('Night is made for evenings. Day is easier to read in sunlight.', 'La nuit est faite pour le soir. Le jour se lit mieux au soleil.'))}</p>
    <div class="seg" role="group">${[['night', LX('Night', 'Nuit')], ['day', LX('Day', 'Jour')], ['auto', LX('Automatic', 'Automatique')]].map(([v, n]) => `<button data-action="set-theme" data-v="${v}" aria-pressed="${(state.settings.theme || 'night') === v}">${esc(n)}</button>`).join('')}</div></section>
  <section class="card"><h2>${esc(t('study_hours'))}</h2><p class="muted small">${esc(t('study_hours_lead'))}</p>
    ${metaLine([`${esc(t('main'))} ${fmtH(sum('main'))} h`, `${esc(t('side'))} ${fmtH(sum('side'))} h`, `${esc(t('eve'))} ${fmtH(sum('eve'))} h`, `<b style="color:var(--ink)">${fmtH(sum('main') + sum('side') + sum('eve'))} h ${esc(t('per_week'))}</b>`])}
    <div class="slot slot-h"><span>${esc(t('kind'))}</span><span>${esc(t('time'))}</span><span>${esc(t('length'))}</span><span></span></div>
    ${days}
    <button class="btn primary block" data-action="slots-save">${esc(t('save_hours'))}</button>
    <button class="link" data-action="slots-reset">${esc(t('reset_hours'))}</button>
  </section>
  <section class="card"><h2>${esc(t('language'))}</h2>
    <div class="seg" role="group"><button data-action="set-lang" data-v="en" aria-pressed="${lang() === 'en'}">English</button><button data-action="set-lang" data-v="fr" aria-pressed="${lang() === 'fr'}">Français</button></div>
    <label class="field" for="name">${esc(t('your_name'))}<input id="name" type="text" value="${esc(state.settings.name)}" data-action="set-name"></label>
    <label class="field" for="startd">${esc(t('start_date'))}<input id="startd" type="date" value="${esc(state.settings.start)}" data-action="set-start"></label>
  </section>
  <section class="card"><h2>${esc(lang() === 'fr' ? 'Hors ligne et données' : 'Offline and data')}</h2>
    <p class="small muted">${esc(IN_CLAUDE ? (sync.refs.settings ? t('sync_note_ok') : t('sync_note_local')) : (lang() === 'fr' ? 'Version hors ligne : tout le contenu est gardé sur cet appareil et marche sans connexion. Vos progrès sont enregistrés ici ; utilisez Exporter/Importer pour les déplacer.' : 'Offline version: all content is stored on this device and works without a connection. Progress is saved here; use Export/Import to move it.'))}</p>
    ${ui.installEvt ? `<button class="btn" data-action="install">${esc(lang() === 'fr' ? 'Installer Orbit sur cet appareil' : 'Install Orbit on this device')}</button>` : ''}
    <label class="check"><input type="checkbox" data-action="saver" ${state.settings.saver ? 'checked' : ''}> ${esc(lang() === 'fr' ? 'Économie de données : animations 2D au lieu de la 3D' : 'Data saver: 2D animations instead of 3D')}</label>
    <div class="row"><button class="btn" data-action="export">${esc(lang() === 'fr' ? 'Exporter mes progrès' : 'Export my progress')}</button><button class="btn" data-action="import">${esc(lang() === 'fr' ? 'Importer des progrès' : 'Import progress')}</button><input type="file" id="import-file" accept="application/json,.json" hidden></div>
    <p class="note">${esc(lang() === 'fr' ? 'L’import fusionne : rien n’est effacé, le meilleur score et la date la plus récente gagnent.' : 'Import merges: nothing is erased; best scores and latest dates win.')}</p></section>
  <section class="card"><h2>${esc(LX('The lake and the sky', 'Le lac et le ciel'))}</h2>
    <p>${esc(LX('At night, fishermen on Lake Tanganyika light lamps on their boats, and from Bujumbura the lake looks like a second sky. In Orbit, every lesson you finish is one of those lamps.', 'La nuit, les pêcheurs du lac Tanganyika allument des lampes sur leurs bateaux, et depuis Bujumbura le lac ressemble à un deuxième ciel. Dans Orbit, chaque leçon terminée est l’une de ces lampes.'))}</p>
    <p>${esc(LX('Above it are 64 real stars in eight real constellations, one star for each idea behind modern AI. They are placed exactly where they set over the lake.', 'Au-dessus, 64 vraies étoiles dans huit vraies constellations, une étoile pour chaque idée derrière l’IA moderne. Elles sont placées exactement là où elles se couchent sur le lac.'))}</p>
    <p class="note">${esc(LX('Star positions: HIPPARCOS catalogue through d3-celestial by Olaf Frohn (BSD licence). Fonts: Young Serif, Atkinson Hyperlegible, Noto Sans Math (Open Font Licence).', 'Positions des étoiles : catalogue HIPPARCOS via d3-celestial d’Olaf Frohn (licence BSD). Polices : Young Serif, Atkinson Hyperlegible, Noto Sans Math (Open Font Licence).'))}</p></section>`;
}

async function drawCert(cv, c, rec) {
  await Promise.all([loadSky(), ...['400 100px "Young Serif"', '400 30px "Atkinson Hyperlegible Next"', '700 30px "Atkinson Hyperlegible Next"'].map(f => document.fonts?.load(f))]).catch(() => {});
  const W = 2000, H = 1414, n = allLessons(c.id).length, X = 120; cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), sky = heroSky(), cons = window.OrbitSky.consOf(sky.group);
  window.OrbitSky.lake(cv, { size: [W, H], zoom: 2.6, group: sky.group, lit: cons.stars.map(() => true), lamps: n, still: true, skyTop: 60, horizon: .64, inset: 262, cx: .77, floor: '#070D24' });
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  const T1 = (s2, y, px, col = '#EEF1FA', face = 'Atkinson Hyperlegible Next', w = 400, x = X) => { g.font = `${w} ${px}px "${face}", Georgia, sans-serif`; g.fillStyle = col; g.fillText(s2, x, y); return g.measureText(s2).width; };
  const word = await new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = 'brand/orbit-wordmark-night.svg'; });
  if (word) g.drawImage(word, X - 4, 92, 300, 300 * 89.7 / 276.6); else T1('Orbit', 170, 90, '#EEF1FA', 'Young Serif');
  T1('Certificate of completion', 330, 40, '#C2CBE8'); T1('Certificat de réussite', 380, 32, '#AAB5D8');
  let px = 128; const name = state.settings.name || 'Joe Ryan Nibigira'; do { px -= 4; g.font = `400 ${px}px "Young Serif"`; } while (g.measureText(name).width > 1240 && px > 60);
  T1(name, 540, px, '#EEF1FA', 'Young Serif');
  T1('finished the Orbit course', 632, 34, '#C2CBE8');
  px = 72; do { px -= 2; g.font = `400 ${px}px "Young Serif"`; } while (g.measureText(c.title.en).width > 1240 && px > 40);
  T1(c.title.en, 716, px, '#FFC15A', 'Young Serif');
  const date = rec.passedAt ? pd(rec.passedAt.slice(0, 10)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '', hrs = loggedFor(c.id);
  let x = X; for (const [k, v] of [['Final exam', `${Math.round((rec.best || 0) * 100)}%`], ['Passed', date], hrs ? ['Studied', `${fmtH(hrs)} h`] : null, ['Course', c.code]].filter(Boolean)) { const w1 = T1(k, 790, 28, '#AAB5D8', undefined, 400, x), w2 = T1(v, 832, 36, '#EEF1FA', undefined, 700, x); x += Math.max(w1, w2) + 64; }
  T1(`Each lamp on the lake is one of the ${n} lessons he finished.`, 1290, 30, '#EEF1FA', undefined, 600);
  T1('Unofficial. Issued by Orbit, a personal study app, not by Google, Coursera, PMI, Anthropic or any school.', 1334, 25, '#AAB5D8');
  T1('Non officiel. Délivré par Orbit, une application d’étude personnelle, et non par une école ou un organisme.', 1368, 25, '#AAB5D8');
}
function vCert(r) {
  const c = courseById(r.id), rec = examRec(`${r.id}-final`);
  if (!c || !rec?.passedAt || !courseDone(c.id)) return `<nav class="crumbs"><a href="#progress">${esc(t('tab_progress'))}</a></nav><section class="card"><h1>${esc(t('certificate'))}</h1><p>${esc(LX('Pass this course’s final exam to unlock its certificate.', 'Réussissez l’examen final de ce cours pour débloquer son certificat.'))}</p></section>`;
  return `<nav class="crumbs"><a href="#progress">${esc(t('tab_progress'))}</a></nav>
  <section class="card cert"><h1>${esc(t('certificate'))}</h1><p class="muted">${tx(c.title)}</p><canvas data-cert="${c.id}" role="img" aria-label="${esc(`${t('certificate')}: ${L(c.title)}`)}"></canvas><p class="note">${esc(t('cert_note'))}</p>
  <div><button class="btn primary" data-action="cert-png" data-id="${c.id}">${esc(t('download_png'))}</button></div></section>`;
}

/* ---------------------------------------------------------------- dialogs */
function openLog(prefillMin) {
  const pos = position('main'), sp = position('side'), now = today();
  const eve = eveningNow(now);
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  // Guess the kind from today's slot closest to now (within 2 hours); default to the AI path.
  const near = slotsFor(now).map(s => { const [h, m] = s.t.split(':').map(Number); const st = h * 60 + m; return { k: s.k, dist: nowMin < st ? st - nowMin : nowMin > st + s.m ? nowMin - st - s.m : 0 }; })
    .filter(x => x.dist <= 120 && (x.k !== 'eve' || eve.length)).sort((a, b) => a.dist - b.dist)[0];
  const guess = near ? near.k : 'main';
  const d = $('#sheet');
  const opts = kind => kind === 'eve'
    ? EVENING.map(e => `<option value="${e.id}" ${eve[0]?.id === e.id ? 'selected' : ''}>${esc(L(e.t))}</option>`).join('')
    : activeSteps(kind).map(s => `<option value="${s.id}" ${s.id === (kind === 'side' ? sp : pos).cur.id ? 'selected' : ''}>${s.n} · ${esc(L(s.t))}</option>`).join('');
  d.innerHTML = `<form class="sheet" method="dialog" id="log-form">
    <h2 id="sheet-title">${esc(t('log_title'))}</h2>
    <div class="seg" role="group">${KINDS.map(k => `<button type="button" data-action="log-kind" data-v="${k}" aria-pressed="${guess === k}">${esc(t(k))}</button>`).join('')}</div>
    <label class="field" for="log-item">${esc(t('what'))}<select id="log-item">${opts(guess)}</select></label>
    <label class="field" for="log-min">${esc(t('length'))}<input id="log-min" type="number" min="5" max="600" step="5" value="${prefillMin || 60}"></label>
    <div class="chips">${[30, 45, 60, 90, 120].map(m => `<button type="button" class="btn small" data-action="log-quick" data-v="${m}">${m}</button>`).join('')}</div>
    <label class="field" for="log-date">${esc(t('date'))}<input id="log-date" type="date" value="${now}" max="${now}"></label>
    <div class="row"><button type="submit" class="btn primary" value="save">${esc(t('save_log'))}</button><button type="button" class="btn" data-action="sheet-close">${esc(t('cancel'))}</button></div>
  </form>`;
  d.dataset.kind = guess;
  d.dataset.opts = '';
  d._opts = opts;
  d.showModal();
  $('#log-form').addEventListener('submit', e => {
    e.preventDefault();
    const m = Math.round(+$('#log-min').value || 0);
    if (m < 1) return;
    state.activity.logs[uid()] = { d: $('#log-date').value || today(), m, k: d.dataset.kind, s: $('#log-item').value, at: Date.now() };
    persist('activity');
    store.del('orbit-timer');
    d.close();
    toast(`${t('logged_ok')}, ${fmtDur(m)}`);
    render();
  });
}
function tickTimer() {
  clearInterval(tickTimer.i);
  const tm = store.get('orbit-timer'); if (!tm) return;
  const upd = () => { const el = $('#timer-el'); if (!el) return clearInterval(tickTimer.i); const s = Math.floor((Date.now() - tm.start) / 1000); el.textContent = `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}`; };
  upd(); tickTimer.i = setInterval(upd, 15000);
}
function examTick() {
  clearInterval(examTick.i);
  const ex = ui.exam; if (!ex || !ex.limit || ex.result) return;
  const upd = () => {
    const left = ex.limit * 60 - Math.floor((Date.now() - ex.started) / 1000);
    const el = $('#exam-timer');
    if (left <= 0) { clearInterval(examTick.i); submitExam(true); return; }
    if (el) el.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  };
  upd(); examTick.i = setInterval(upd, 1000);
}
function shuffle(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
function submitExam() {
  const ex = ui.exam; if (!ex) return;
  const right = ex.qs.filter((q, i) => isRight(q, ex.answers[i])).length, kind = examDef(ex.id)?.kind;
  const [ecid, ...erest] = ex.id.split('-'); const emid = erest.join('-');
  ex.qs.forEach((q, i) => { const ok = isRight(q, ex.answers[i]); if (!q.gen) noteMistake(q.key || `${ecid}-${emid}-${q.id}`, !ok); if (q.lesson) noteSkill(q.lesson, ok); });
  persist('activity');
  const score = right / ex.qs.length;
  ex.result = { score };
  const prev = state.progress.exams[ex.id] || { best: 0, attempts: 0, passedAt: null };
  state.progress.exams[ex.id] = { best: Math.max(prev.best || 0, score), attempts: (prev.attempts || 0) + 1, last: score, lastAt: Date.now(),
    passedAt: prev.passedAt || (score >= passMark(kind) ? new Date().toISOString() : null) };
  persist('progress');
  const missed = {}; ex.qs.forEach((q, i) => { if (q.lesson) { const m = missed[q.lesson] ||= [0, 0]; m[1]++; if (isRight(q, ex.answers[i])) m[0]++; } });
  addAttempt({ id: ex.id, kind, score, n: ex.qs.length, right, dur: Math.round((Date.now() - ex.started) / 1000), by: missed });
  clearInterval(examTick.i);
  render().then(() => window.scrollTo(0, 0));
}
async function downloadCert(id) {
  const cv = document.createElement('canvas'); await drawCert(cv, courseById(id), examRec(`${id}-final`));
  cv.toBlob(b => saveFile(`orbit-certificate-${id}.png`, b), 'image/png');
}


/* ---------------------------------------------------------------- lesson extras: partial updates, scenes, teach-back, tutor */
function findLessonByKey(key) {
  const m = key.match(/^(.*)-(p\d+|q\d+)$/); if (!m) return null;
  const f = findLesson(m[1]); if (!f) return null;
  if (m[2][0] === 'p') return { ...f, isQuiz: false, p: f.lesson.practice[+m[2].slice(1)] };
  return { ...f, isQuiz: true, q: (f.lesson.quiz || []).find(q => q.id === m[2]) };
}
function patchQuestion(key) {
  const f = findLessonByKey(key), el = document.querySelector(`[data-qwrap="${CSS.escape(key)}"]`);
  if (!f || !el) { render(); return; }
  const html = f.isQuiz ? qHTML(key, f.q, 'instant', ui.answers[key]) : practiceHTML(key, f.p);
  const tmp = document.createElement('div'); tmp.innerHTML = html; const nu = tmp.firstElementChild;
  el.replaceWith(nu);
  const fb = nu.querySelector('.why'); if (fb && !REDUCED) fb.animate([{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(0.23,1,0.32,1)' });
  const all = (f.lesson.quiz || []).every(q => ui.answers[`${f.lesson.id}-${q.id}`] != null);
  const btn = document.querySelector('[data-action="finish-lesson"]'); if (btn && all) { btn.disabled = false; btn.nextElementSibling?.classList.contains('note') && btn.nextElementSibling.remove(); }
}
ui.sceneDefs = {}; ui.sceneCleanups = []; ui.chats = {};
function sceneHTML(l) {
  const list = l.scenes || (l.scene ? [l.scene] : []);
  if (!list.length) return '';
  return `<div class="block"><h2 class="label">${esc(lang() === 'fr' ? 'Voir en mouvement' : 'See it move')}</h2>${list.map((sc, i) => { const k = `${l.id}-s${i}`; ui.sceneDefs[k] = sc; return `<figure class="scene" data-scene-key="${k}"><div class="scene-mount"><p class="small muted">${esc(lang() === 'fr' ? 'Chargement de l’animation…' : 'Loading the animation…')}</p></div>${sc.caption ? `<figcaption>${tx(sc.caption)}${['orbit3d', 'prism3d'].includes(sc.type) && !state.settings.saver ? ` ${esc(LX('Drag to rotate.', 'Faites glisser pour tourner.'))}` : ''}</figcaption>` : ''}</figure>`; }).join('')}</div>`;
}
/* ---------------------------------------------------------------- the lake and the sky */
let skyP = null, skyChart = null;
function loadSky() { if (window.OrbitSky) return Promise.resolve(); if (!skyP) skyP = new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'js/sky.js'; sc.onload = res; sc.onerror = () => { skyP = null; rej(new Error('sky')); }; document.head.appendChild(sc); }); return skyP; }
const calm = () => REDUCED || !!state.settings.saver;
function applyTheme() {
  const th = state.settings.theme || 'night'; document.documentElement.dataset.look = th;
  const day = th === 'day' || (th === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', day ? '#EDF1FA' : '#0A1230');
}
const skyData = () => ({ states: Object.fromEntries(concepts.groups.map(g => [g.id, g.items.map(conceptState)])), names: Object.fromEntries(concepts.groups.map(g => [g.id, g.items.map(it => L(it.name))])), title: id => L(window.OrbitSky.consOf(id).name), still: calm() });
function mountSky() {
  skyChart = null;
  const ct = $('[data-cert]'); if (ct) { drawCert(ct, courseById(ct.dataset.cert), examRec(`${ct.dataset.cert}-final`)).catch(() => {}); return; }
  const lk = $('[data-lake]'), ch = $('[data-sky]'), mini = $('[data-minisky]');
  if (!lk && !ch && !mini) return;
  loadSky().then(() => {
    if (lk?.isConnected) { const wide = window.innerWidth >= 900; ui.sceneCleanups.push(window.OrbitSky.lake(lk, { ...heroSky(), lamps: lampCount(), skyTop: wide ? 40 : 158, horizon: wide ? .58 : .555, inset: wide ? 150 : 154, cx: wide ? .7 : .5, still: calm(), floor: getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() === '#0A1230' ? '#0A1230' : null })); }
    if (mini?.isConnected && concepts) { const c = window.OrbitSky.chart(mini, { ...skyData(), mini: true, still: true, onGroup() {}, onStar() {} }); ui.sceneCleanups.push(() => c.destroy()); }
    if (ch?.isConnected && concepts) {
      const sk = ui.sky; skyChart = window.OrbitSky.chart(ch, { ...skyData(), group: ui.skyFrom === undefined ? sk.g : ui.skyFrom, onGroup: g => pickGroup(g), onStar: (g, i) => pickStar(g, i) });
      ui.sceneCleanups.push(() => skyChart?.destroy());
      if (ui.skyFrom !== undefined) { skyChart.go(sk.g, sk.i); ui.skyFrom = undefined; } else if (sk.i >= 0) skyChart.mark(sk.i);
    }
  }).catch(() => { /* the page works without the picture */ });
}
function pickGroup(g) { const y = window.scrollY; ui.skyFrom = ui.sky.g; ui.sky = { g, i: -1 }; render().then(() => window.scrollTo(0, y)); }
function pickStar(g, i) {
  ui.sky.i = i; skyChart?.mark(i);
  document.querySelectorAll('.item.pick').forEach(e => e.classList.remove('pick'));
  const el = document.getElementById(`star-${g}-${i}`); if (el) { el.classList.add('pick'); el.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); }
}
// finishing a lesson: the new lamp lights on the lake
let glowOff = null;
function closeGlow() { glowOff?.(); glowOff = null; $('#glow').close(); }
function openGlow(f, score, before) {
  const d = $('#glow'), n = lampCount(), nx = f.list[f.index + 1], pct = Math.round(score * 100);
  const star = concepts ? concepts.groups.flatMap(g => g.items.map((it, i) => ({ g, it, i }))).find(x => isLit(conceptState(x.it)) && !before.has(x.it.id)) : null;
  const exam = !nx && content[f.course.id]?.modules?.[f.module.id]?.exam && !examPassed(`${f.course.id}-${f.module.id}`);
  const nth = lang() === 'fr' ? (n === 1 ? 'Votre première lampe est allumée' : `Votre ${n}e lampe est allumée`) : n === 1 ? 'Your first lamp is lit' : `Lamp number ${n} is lit`;
  const go = nx ? [`#lesson-${nx.id}`, LX('Next lesson', 'Leçon suivante')] : exam ? [`#exam-${f.course.id}-${f.module.id}`, LX('Take the module exam', 'Passer l’examen du module')] : [`#course-${f.course.id}`, t('back_course')];
  d.innerHTML = `<div class="glow-in"><canvas aria-hidden="true"></canvas><div class="glow-tx"><h2>${esc(nth)}</h2><p>${tx(f.lesson.title)}. ${esc(LX(`You scored ${pct}% on the quiz.`, `Vous avez ${pct} % au quiz.`))} ${score < PASS ? esc(LX('Come back for 80% or more whenever you like.', 'Revenez viser 80 % ou plus quand vous voulez.')) : ''}</p>
    ${star ? `<p><b style="color:var(--accent)">${esc(LX('A star lit up too:', 'Une étoile s’est aussi allumée :'))}</b> ${tx(star.it.name)}</p>` : ''}
    ${nx ? `<p class="muted">${esc(LX('Up next:', 'Ensuite :'))} ${tx(nx.title)}</p>` : ''}<a class="btn primary block" data-action="glow-close" href="${go[0]}">${esc(go[1])}</a><a class="btn block" data-action="glow-close" href="#today">${esc(LX('Done for now', 'Terminé pour l’instant'))}</a></div></div>`;
  d.showModal();
  loadSky().then(() => { const hs = star ? { group: star.g.id, lit: star.g.items.map(it => isLit(conceptState(it))) } : heroSky(); glowOff = window.OrbitSky.lake(d.querySelector('canvas'), { ...hs, lamps: n, fresh: true, skyTop: 24, horizon: .5, inset: 26, cx: .5, still: calm(), floor: '#0A1230' }); }).catch(() => {});
}
let scenesP = null;
function loadScenes() { if (window.OrbitScenes) return Promise.resolve(); if (!scenesP) scenesP = new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'js/scenes.js'; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); }); return scenesP; }
function cleanupScenes() { ui.sceneCleanups.forEach(f => { try { f(); } catch { /* ignore */ } }); ui.sceneCleanups = []; }
function mountScenes() {
  const figs = document.querySelectorAll('[data-scene-key]'); if (!figs.length) return;
  loadScenes().then(() => figs.forEach(fig => {
    if (!fig.isConnected) return;
    const def = ui.sceneDefs[fig.dataset.sceneKey]; const mount = fig.querySelector('.scene-mount');
    if (def.type === 'vis') { mount.innerHTML = ''; window.Orbit.VIS?.[def.name]?.(mount); return; } // interactive maths figures live in vis.js and lab.js
    ui.sceneCleanups.push(window.OrbitScenes.mount(mount, def, { lang: lang(), reduced: REDUCED, saver: !!state.settings.saver, L }));
  })).catch(() => figs.forEach(f => { f.querySelector('.scene-mount').innerHTML = `<p class="small muted">${esc(lang() === 'fr' ? 'Animation indisponible hors ligne pour l’instant.' : 'Animation not available offline yet.')}</p>`; }));
}
function keyIdeas(l) { if (l.deep?.terms) return l.deep.terms.map(x => L(x.t || x.w || x.term || x[0] || '')).filter(Boolean).slice(0, 5); return [...new Set((L(l.core).match(/\*\*(.+?)\*\*/g) || []).map(x => x.slice(2, -2).replace(/[:.]$/, '')))].slice(0, 6); }
function teachHTML(l) {
  const saved = state.progress.teach?.[l.id]?.text || '';
  const keys = keyIdeas(l);
  return `<div class="block"><h2 class="label">${esc(lang() === 'fr' ? 'Expliquez-le à votre tour' : 'Teach it back')}</h2>
    <p class="small muted">${esc(lang() === 'fr' ? 'Expliquez l’idée en 2–3 phrases, comme à un membre de votre équipe. C’est la façon la plus sûre de vérifier que vous avez compris.' : 'Explain the idea in 2–3 sentences, as you would to someone on your team. It is the surest test that you understood it.')}</p>
    <textarea id="teach-${esc(l.id)}" aria-label="${esc(lang() === 'fr' ? 'Votre explication' : 'Your explanation')}">${esc(saved)}</textarea>
    ${keys.length ? `<p class="small muted">${esc(lang() === 'fr' ? 'Avez-vous utilisé ces mots ?' : 'Did you use these words?')} ${keys.map(k => inline(k)).join(', ')}</p>` : ''}
    <div class="row"><button class="btn small" data-action="teach-save" data-id="${esc(l.id)}">${esc(t('saved') === 'Saved' ? 'Save' : 'Enregistrer')}</button>
    <button class="btn small" data-action="teach-ai" data-id="${esc(l.id)}" data-needs-sample hidden>${esc(lang() === 'fr' ? 'Avis du tuteur' : 'Get tutor feedback')}</button></div>
    <div class="why" id="teach-out-${esc(l.id)}" hidden></div></div>`;
}
function tutorHTML(l) {
  return `<details class="panel" data-needs-sample hidden><summary>${esc(lang() === 'fr' ? 'Demander au tuteur' : 'Ask the tutor')}</summary>
    <p class="small muted">${esc(lang() === 'fr' ? 'Questions sur cette leçon. Le tuteur explique la méthode mais ne donne jamais de réponses aux évaluations notées.' : 'Ask about this lesson. The tutor explains the method but never gives answers to graded assessments.')}</p>
    <div class="chat" id="chat-${esc(l.id)}"></div>
    <textarea id="ask-${esc(l.id)}" aria-label="${esc(lang() === 'fr' ? 'Votre question' : 'Your question')}"></textarea>
    <button class="btn small" data-action="tutor-send" data-id="${esc(l.id)}">${esc(lang() === 'fr' ? 'Envoyer' : 'Send')}</button></details>`;
}
let sampleP = null;
function getSample() { if (!IN_CLAUDE) return Promise.resolve(null); if (!sampleP) sampleP = window.claude.use('sample').catch(() => null); return sampleP; }
function wireLessonExtras() { getSample().then(sm => { if (sm) document.querySelectorAll('[data-needs-sample]').forEach(e => { e.hidden = false; }); }); }
const VENTURES = 'Osvion Studio (web/marketing agency), JR Events (events, Fancy Fridays), BZWTP (zero-waste programme in Bujumbura), PrimeCleanSolutions, Burux (solar), Genda (electric taxi app), Van Beach Resort (client), and his AI projects Survivor (earn-or-die agent), ANGE Noée (personal assistant) and a Python paper-trading bot';
function lessonContext(l) { return `Lesson: ${L(l.title)}\nCore idea:\n${L(l.core)}\nWorked example:\n${L(l.example)}`; }
const sampleErr = e => ({ not_granted: lang() === 'fr' ? 'Le tuteur n’est pas autorisé dans cette vue.' : 'The tutor is not allowed in this view.', rate_limited: lang() === 'fr' ? 'Trop de demandes. Réessayez dans un moment.' : 'Too many requests. Try again in a moment.' }[e?.code] || (lang() === 'fr' ? 'Le tuteur n’a pas pu répondre. Réessayez.' : 'The tutor could not answer. Try again.'));
async function teachFeedback(id) {
  const f = findLesson(id), sm = await getSample(); if (!f || !sm) return;
  const text = $('#teach-' + CSS.escape(id))?.value.trim(); const out = $('#teach-out-' + CSS.escape(id));
  if (!text) { toast(lang() === 'fr' ? 'Écrivez d’abord votre explication.' : 'Write your explanation first.'); return; }
  state.progress.teach[id] = { text: text.slice(0, 2000), at: Date.now() }; persist('progress');
  out.hidden = false; out.textContent = lang() === 'fr' ? 'Le tuteur lit…' : 'The tutor is reading…';
  const prompt = `You are Orbit, a demanding but kind tutor for Joe, a 24-year-old founder in Bujumbura. Reply in ${lang() === 'fr' ? 'French' : 'English'}, plain text, at most 110 words.\n\n${lessonContext(f.lesson)}\n\nJoe's teach-back (his own explanation):\n"""${text}"""\n\nGive: 1) one line on what he got right; 2) at most 3 short bullets naming anything missing or wrong, each tied to the lesson; 3) one probing question that makes him apply the idea to one of his ventures. Do not rewrite his answer for him.`;
  try { await sm(prompt, { cache: false, onText: ({ text: tx }) => { out.textContent = tx; } }); } catch (e) { out.textContent = e?.text || sampleErr(e); }
}
async function tutorSend(id) {
  const f = findLesson(id), sm = await getSample(); if (!f || !sm) return;
  const box = $('#ask-' + CSS.escape(id)), chat = $('#chat-' + CSS.escape(id)); const q = box.value.trim(); if (!q) return;
  const turns = ui.chats[id] || (ui.chats[id] = []);
  turns.push({ role: 'user', content: q }); box.value = '';
  const me = document.createElement('div'); me.className = 'msg me'; me.textContent = q; chat.appendChild(me);
  const ai = document.createElement('div'); ai.className = 'msg ai'; ai.textContent = lang() === 'fr' ? 'Réflexion…' : 'Thinking…'; chat.appendChild(ai); chat.scrollTop = chat.scrollHeight;
  const RULES = `You are Orbit's tutor for one lesson. Learner: Joe, founder in Bujumbura (French first, fluent English). His ventures: ${VENTURES}. Reply in ${lang() === 'fr' ? 'French' : 'English'}, plain text, at most 150 words, one idea at a time, using his ventures as examples. Teach Socratically: when he is stuck, give a hint before the answer. HONOUR RULE: if he asks for answers to a graded Coursera, PMI/CAPM or Claude Academy assessment or capstone, refuse that part kindly and teach the method on a parallel example instead.\n\n${lessonContext(f.lesson)}`;
  try {
    const { text } = await sm([{ role: 'user', content: RULES }, ...turns.slice(-8)], { cache: false, onText: ({ text: tx }) => { ai.textContent = tx; chat.scrollTop = chat.scrollHeight; } });
    turns.push({ role: 'assistant', content: text });
  } catch (e) { ai.textContent = e?.text || sampleErr(e); turns.pop(); }
}
async function saveFile(name, blob) {
  if (IN_CLAUDE) {
    const dl = await window.claude.use('downloads').catch(() => null);
    if (!dl) { toast(t('downloads_off')); return; }
    dl.save({ filename: name, data: blob }).catch(e => { if (e?.code !== 'declined') toast(t('download_failed')); });
    return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
document.addEventListener('change', e => {
  if (e.target.id !== 'import-file' || !e.target.files?.[0]) return;
  const fr = new FileReader();
  fr.onload = () => {
    try {
      const inc = JSON.parse(fr.result);
      if (!inc.progress || !inc.activity) throw new Error('bad');
      for (const n of ['progress', 'activity', 'work', 'labs']) if (inc[n]) state[n] = merge[n](state[n], { ...blank()[n], ...inc[n] });
      if (inc.settings) state.settings = merge.settings(state.settings, inc.settings);
      DOCS.forEach(persist);
      toast(lang() === 'fr' ? 'Progrès importés et fusionnés.' : 'Progress imported and merged.'); render();
    } catch { toast(lang() === 'fr' ? 'Ce fichier n’est pas une sauvegarde Orbit.' : 'That file is not an Orbit backup.'); }
  };
  fr.readAsText(e.target.files[0]);
});
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ui.installEvt = e; if (route().name === 'prefs') render(); });
if (!IN_CLAUDE && 'serviceWorker' in navigator && /^https?:/.test(location.protocol)) { navigator.serviceWorker.register('sw.js').catch(() => { /* offline mode unavailable */ });
  // a new version is ready: show it at the next page change, never in the middle of an exam or while something is being typed
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { ui.fresh = true; toast(LX('A new version of Orbit is ready. It opens at your next page change.', 'Une nouvelle version d’Orbit est prête. Elle s’ouvre au prochain changement de page.')); });
  window.addEventListener('hashchange', () => { if (ui.fresh && !(ui.exam && !ui.exam.result) && !location.hash.startsWith('#practical')) location.reload(); }); }

/* ---------------------------------------------------------------- events */
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-action]'); if (!el) return;
  const a = el.dataset.action;
  if (['practice-text', 'wk-text', 'slot-edit', 'set-name', 'set-start', 'type-ans'].includes(a)) return;
  if (registry.actions[a]) { registry.actions[a](el, e); return; }
  if (a === 'pick') {
    const key = el.dataset.key, i = +el.dataset.i;
    if (key.startsWith('exam-')) { ui.exam.answers[ui.exam.idx] = i; render(); return; }
    if (key === 'review') {
      const rv = ui.review; if (rv.chosen != null) return; rv.chosen = i;
      const live = rv.queue.filter(k => questionById(k)); const qk = live[rv.i]; const { q } = questionById(qk);
      const ok = i === q.answer; if (ok) rv.right++;
      noteMistake(qk, !ok); { const lid = questionById(qk).lesson?.id; if (lid) noteSkill(lid, ok); }
      if (!ok && rv.mode === 'due') state.activity.reviews[qk] = { ivl: 1, due: addDays(today(), 1), at: Date.now() };
      bumpDay('r'); persist('activity'); render(); return;
    }
    if (ui.answers[key] != null) return;
    ui.answers[key] = i;
    const f = findLessonByKey(key);
    if (f && f.isQuiz) { noteMistake(key, i !== f.q.answer); noteSkill(f.lesson.id, i === f.q.answer); persist('activity'); }
    patchQuestion(key); return;
  }
  if (a === 'reveal') { ui.practice[el.dataset.key] = { ...(ui.practice[el.dataset.key] || {}), open: true }; patchQuestion(el.dataset.key); return; }
  if (a === 'self') { ui.practice[el.dataset.key] = { ...(ui.practice[el.dataset.key] || {}), self: el.dataset.v }; patchQuestion(el.dataset.key); return; }
  if (a === 'rv-mode') {
    const mode = el.dataset.v;
    const queue = mode === 'due' ? dueReviews().slice(0, 20) : Object.entries(state.activity.mistakes || {}).filter(([, m]) => !m.fixed).map(([k]) => k).slice(0, 20);
    ui.review = { mode, queue, i: 0, chosen: null, right: 0, graded: false }; render(); return;
  }
  if (a === 'rv-grade') {
    const rv = ui.review, live = rv.queue.filter(k => questionById(k)), qk = live[rv.i], r = state.activity.reviews[qk];
    const ivl = nextIvl(r, el.dataset.g);
    state.activity.reviews[qk] = { ivl, due: addDays(today(), ivl), at: Date.now() };
    persist('activity'); rv.i++; rv.chosen = null; render(); return;
  }
  if (a === 'free-done') { if (el.checked) state.progress.lessons[el.dataset.k] = { at: Date.now(), score: 1, bonus: true }; else state.progress.lessons[el.dataset.k] = { at: Date.now(), off: true }; persist('progress'); render(); return; }
  if (a === 'saver') { state.settings.saver = el.checked; persist('settings'); return; }
  if (a === 'teach-ai') { teachFeedback(el.dataset.id); return; }
  if (a === 'tutor-send') { tutorSend(el.dataset.id); return; }
  if (a === 'teach-save') { const tx = $('#teach-' + CSS.escape(el.dataset.id)); if (tx) { state.progress.teach[el.dataset.id] = { text: tx.value.slice(0, 2000), at: Date.now() }; persist('progress'); toast(t('saved')); } return; }
  if (a === 'install') { if (ui.installEvt) { ui.installEvt.prompt(); ui.installEvt = null; render(); } return; }
  if (a === 'import') { $('#import-file')?.click(); return; }
  if (a === 'finish-lesson') {
    const f = findLesson(el.dataset.id); if (!f) return;
    const qs = f.lesson.quiz || [];
    const right = qs.filter(q => ui.answers[`${f.lesson.id}-${q.id}`] === q.answer).length;
    const score = qs.length ? right / qs.length : 1;
    const had = state.progress.lessons[f.lesson.id], litBefore = new Set((concepts?.groups || []).flatMap(g => g.items).filter(it => isLit(conceptState(it))).map(it => it.id));
    state.progress.lessons[f.lesson.id] = { at: had?.at || Date.now(), score: Math.max(had?.score || 0, score) };
    for (const q of qs) { const k = `${f.lesson.id}-${q.id}`; if (!state.activity.reviews[k]) state.activity.reviews[k] = { box: 0, due: addDays(today(), 1), at: Date.now() }; }
    if (!had) bumpDay('l');
    persist('progress'); persist('activity');
    if (!had) openGlow(f, score, litBefore);
    else { toast(`${t('lesson_done')}, ${Math.round(score * 100)}%`); const nx = f.list[f.index + 1]; location.hash = nx ? `#lesson-${nx.id}` : `#course-${f.course.id}`; }
    return;
  }
  if (a === 'exam-start') {
    const d = examDef(el.dataset.id); if (!d) return;
    const qs = d.draw ? shuffle(d.questions).slice(0, d.draw) : d.kind === 'mock' ? d.questions : shuffle(d.questions);
    ui.exam = { id: el.dataset.id, qs, idx: 0, answers: qs.map(() => null), started: Date.now(), limit: d.limit || 0, result: null };
    await render(); examTick(); return;
  }
  if (a === 'exam-next') { ui.exam.idx = Math.min(ui.exam.idx + 1, ui.exam.qs.length - 1); render(); return; }
  if (a === 'exam-prev') { ui.exam.idx = Math.max(ui.exam.idx - 1, 0); render(); return; }
  if (a === 'exam-submit') { submitExam(); return; }
  if (a === 'review-next') { ui.review.i++; ui.review.chosen = null; ui.review.graded = false; render(); return; }
  if (a === 'log') { openLog(); return; }
  if (a === 'log-quick') { $('#log-min').value = el.dataset.v; return; }
  if (a === 'log-kind') {
    const d = $('#sheet'); d.dataset.kind = el.dataset.v;
    d.querySelectorAll('[data-action="log-kind"]').forEach(b => b.setAttribute('aria-pressed', b === el));
    $('#log-item').innerHTML = d._opts(el.dataset.v); return;
  }
  if (a === 'sheet-close') { $('#sheet').close(); return; }
  if (a === 'timer-start') { store.set('orbit-timer', { start: Date.now() }); render(); return; }
  if (a === 'timer-stop') { const tm = store.get('orbit-timer'); const min = tm ? Math.max(5, Math.round((Date.now() - tm.start) / 60000)) : 60; openLog(min); return; }
  if (a === 'del-log') { const l = state.activity.logs[el.dataset.id]; if (l) { l.del = true; persist('activity'); render(); } return; }
  if (a === 'replan-ok') { state.settings.replanSeen = true; persist('settings'); render(); return; }
  if (a === 'toggle-opt') { state.settings.optional = el.checked; persist('settings'); render(); return; }
  if (a === 'set-theme') { state.settings.theme = el.dataset.v; persist('settings'); render(); return; }
  if (a === 'sky') { pickGroup(el.dataset.g || null); return; }
  if (a === 'glow-close') { closeGlow(); return; }
  if (a === 'set-lang') { state.settings.lang = el.dataset.v; persist('settings'); render(); return; }
  if (a === 'slot-add') { (ui.slotsDraft[el.dataset.d] ||= []).push({ k: 'main', t: '13:00', m: 60 }); render(); return; }
  if (a === 'slot-del') { ui.slotsDraft[el.dataset.d].splice(+el.dataset.i, 1); render(); return; }
  if (a === 'slots-reset') { ui.slotsDraft = clone(DEFAULT_SLOTS); render(); return; }
  if (a === 'slots-save') { state.settings.slots = clone(ui.slotsDraft); persist('settings'); toast(t('saved')); render(); return; }
  if (a === 'wk-check') { ui.weeklyDraft[el.dataset.k] = el.checked; return; }
  if (a === 'wk-save') { const w = { ...ui.weeklyDraft }; const mon = w.mon; delete w.mon; state.progress.weekly[mon] = { ...w, savedAt: Date.now() }; persist('progress'); toast(t('saved')); render(); return; }
  if (a === 'cert-png') { downloadCert(el.dataset.id); return; }
  if (a === 'export') {
    saveFile(`orbit-backup-${today()}.json`, new Blob([JSON.stringify(state)], { type: 'application/json' }));
  }
});
document.addEventListener('input', e => {
  const el = e.target, a = el.dataset?.action;
  if (a === 'type-ans' && el.dataset.key.startsWith('exam-') && ui.exam) { ui.exam.answers[ui.exam.idx] = el.value; const b = document.querySelector('[data-action="exam-submit"]'); if (b) b.disabled = ui.exam.answers.some(x => x == null || x === ''); }
  if (a === 'practice-text') ui.practice[el.dataset.key] = { ...(ui.practice[el.dataset.key] || {}), text: el.value };
  if (a === 'wk-text') ui.weeklyDraft[el.dataset.k] = el.value;
});
document.addEventListener('change', e => {
  const el = e.target, a = el.dataset?.action;
  if (a === 'slot-edit') { const s = ui.slotsDraft[el.dataset.d][+el.dataset.i]; s[el.dataset.f] = el.dataset.f === 'm' ? Math.max(15, Math.round(+el.value || 15)) : el.value; render(); }
  if (a === 'set-name') { state.settings.name = el.value.trim().slice(0, 80) || 'Joe Ryan Nibigira'; persist('settings'); }
  if (a === 'set-start' && /^\d{4}-\d{2}-\d{2}$/.test(el.value)) { state.settings.start = el.value; persist('settings'); }
});
$('#menu-btn').addEventListener('click', () => { const d = $('#menu'); d.innerHTML = `<div class="more-in">${document.querySelector('.side').innerHTML.replace(/ id="[^"]+"/g, '')}<button type="button" class="btn block" data-action="menu-close">${esc(LX('Close', 'Fermer'))}</button></div>`; d.showModal(); });
$('#menu').addEventListener('click', e => { if (e.target.closest('a') || e.target.closest('[data-action="menu-close"]') || e.target === e.currentTarget) e.currentTarget.close(); });
$('#lang').addEventListener('click', () => { state.settings.lang = lang() === 'fr' ? 'en' : 'fr'; persist('settings'); render(); });

/* ---------------------------------------------------------------- boot */
window.Orbit = { registry, ui, S, T, L, LX, t, esc, md, tx, txc, ms, inline, nodot, metaLine, $, REDUCED, IN_CLAUDE, PASS, PASS_FINAL, passMark, STEPS, EVENING, DAYS, LANES, BREAKS, uid, today, addDays, mondayOf, dow, diffDays, fmtDate, fmtLong, fmtH, fmtDur, fmtClock, addMin, lang, clone, shuffle, toast, persist, render, saveFile, isRight, noteSkill, noteMistake, addAttempt, qHTML, bumpDay,
  proofDone, loadCourse, loadCatalog, courseById, allLessons, findLesson, questionById, lessonDone, examRec, examPassed, moduleUnlocked, courseLocked, courseDone, courseStarted, missingPrereqs, sheetOf, courseStats, nextLesson, stepById, laneOf, position, layout, loggedFor, loggedLane, weekLogged, weekPlanned, weekMin, slotsFor, inBreak, dueReviews, streak, orbitSVG, pill, realLink, conceptState, conceptCounts, conceptWhere, isLit, retention, openMistakes, slipping, lampCount, keyIdeas, getSample, sampleErr, VENTURES, lessonContext, openLog, examDef, masteryOf, MASTERY,
  get state() { return state; }, get catalog() { return catalog; }, get concepts() { return concepts; }, get content() { return content; }, get uni() { return uni; } };
setSync('wait');
const boot = () => render().then(() => startSync());
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ a: ui.answers, p: ui.practice, e: ui.exam && !ui.exam.result ? ui.exam : null }));
hot?.ready?.(d => { if (!d || !d.a) return; Object.assign(ui.answers, d.a); Object.assign(ui.practice, d.p || {}); if (d.e) ui.exam = d.e; render().then(() => { if (ui.exam) examTick(); }); });
})();

export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export const INTERESTS = [
  'Coding', 'AI & ML', 'Startups', 'Reading', 'Music', 'Guitar', 'Movies', 'Anime', 'Gaming', 'Football', 'Cricket',
  'Basketball', 'Gym', 'Running', 'Yoga', 'Hiking', 'Travel', 'Photography', 'Art', 'Dance', 'Cooking', 'Coffee',
  'Volunteering', 'Debate', 'Public speaking', 'Writing', 'Podcasts', 'Fashion', 'Pets', 'Chess', 'Meditation', 'Research',
];

export const GENDERS = [
  { value: 'MAN', label: 'Man' }, { value: 'WOMAN', label: 'Woman' },
  { value: 'NON_BINARY', label: 'Non-binary' }, { value: 'PREFER_NOT_TO_SAY', label: 'Prefer not to say' },
];

// "Vibes": what a student is open to. Values must match the backend enum com.campusconnect.entity.Intent
export const INTENTS = [
  { value: 'STUDY_BUDDY', label: 'Study buddies', emoji: '📚', hint: 'Exam prep, notes and motivation' },
  { value: 'PROJECT_COLLAB', label: 'Project partners', emoji: '💡', hint: 'Group projects, research, startup ideas' },
  { value: 'LANGUAGE_EXCHANGE', label: 'Language exchange', emoji: '🗣️', hint: 'Practise a language together' },
  { value: 'COFFEE_HANGOUT', label: 'Coffee & hangouts', emoji: '☕', hint: 'Casual meet-ups between classes' },
  { value: 'CAMPUS_FRIENDS', label: 'Campus friends', emoji: '👋', hint: 'New in town or new at uni' },
  { value: 'ACTIVITY_PARTNER', label: 'Activity partners', emoji: '🏃', hint: 'Gym, sports, hikes, events' },
  { value: 'DATING', label: 'Dating', emoji: '💜', hint: 'Open to romance, at your own pace' },
];
export const intentOf = (v) => INTENTS.find((i) => i.value === v);
export const genderLabel = (v) => GENDERS.find((g) => g.value === v)?.label || '';

export const COUNTRY_CODES = [
  { code: '+91', label: '🇮🇳 +91' }, { code: '+36', label: '🇭🇺 +36' }, { code: '+1', label: '🇺🇸 +1' },
  { code: '+44', label: '🇬🇧 +44' }, { code: '+49', label: '🇩🇪 +49' }, { code: '+971', label: '🇦🇪 +971' },
  { code: '+92', label: '🇵🇰 +92' }, { code: '+880', label: '🇧🇩 +880' }, { code: '+94', label: '🇱🇰 +94' },
  { code: '+977', label: '🇳🇵 +977' }, { code: '+61', label: '🇦🇺 +61' }, { code: '+234', label: '🇳🇬 +234' },
  { code: '+20', label: '🇪🇬 +20' }, { code: '+90', label: '🇹🇷 +90' },
];

export const REPORT_REASONS = ['Fake profile or impersonation', 'Harassment or abusive behaviour', 'Inappropriate photos or content', 'Spam or scam', 'Underage user', 'Other'];

// Rename the product here. (Backend emails use the BRAND_NAME environment variable.)
export const BRAND = { name: 'CampusSpark', stem: 'Campus', accent: 'Spark', tagline: 'Find your people on campus.' };

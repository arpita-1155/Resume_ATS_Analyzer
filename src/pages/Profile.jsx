import { useState, useEffect } from "react";
import {
  User, Briefcase, Code2, Plus,
  Trash2, Save, CheckCircle, Info, Loader2
} from "lucide-react";

// ── Firebase Imports ──────────────────────────────────────────────────────────
import { doc, setDoc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { db, auth } from "../firebase";

// ── Form Field Components ─────────────────────────────────────────────────────
function InputField({ label, placeholder, value, onChange, type = "text", icon: Icon }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        )}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full text-sm bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl py-2.5 ${
            Icon ? "pl-9 pr-4" : "px-4"
          } text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors`}
        />
      </div>
    </div>
  );
}

function TextAreaField({ label, placeholder, value, onChange, rows = 3, hint }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
        {hint && (
          <span className="text-xs text-gray-400 flex items-center gap-1">
            <Info size={11} /> {hint}
          </span>
        )}
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="w-full text-sm bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none transition-colors"
      />
    </div>
  );
}

function ExperienceEntry({ entry, index, onChange, onRemove }) {
  return (
    <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 space-y-3">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-500">
          Experience #{index + 1}
        </span>
        <button
          onClick={() => onRemove(index)}
          className="text-gray-400 hover:text-red-500 transition-colors"
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <InputField
          label="Job Title"
          placeholder="e.g. AI Engineer"
          value={entry.title}
          onChange={(val) => onChange(index, "title", val)}
        />
        <InputField
          label="Company"
          placeholder="e.g. Tech Corp"
          value={entry.company}
          onChange={(val) => onChange(index, "company", val)}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <InputField
          label="Start Date"
          placeholder="e.g. Jan 2024"
          value={entry.startDate}
          onChange={(val) => onChange(index, "startDate", val)}
        />
        <InputField
          label="End Date"
          placeholder="e.g. Present"
          value={entry.endDate}
          onChange={(val) => onChange(index, "endDate", val)}
        />
      </div>

      <TextAreaField
        label="Responsibilities & Achievements"
        placeholder="• Developed Machine Learning pipelines...&#10;• Optimized Deep Learning architectures..."
        value={entry.description}
        onChange={(val) => onChange(index, "description", val)}
        rows={4}
        hint="Use keywords from target JDs"
      />
    </div>
  );
}

// ── Main Profile Page ─────────────────────────────────────────────────────────
const EMPTY_EXPERIENCE = {
  title: "", company: "", startDate: "", endDate: "", description: "",
};

const DEFAULT_PROFILE = {
  name: "",
  headline: "",
  email: "",
  skills: "",
  summary: "",
  education: "",
  experiences: [],
};

export default function Profile() {
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [saved, setSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);

  // Listen for the logged-in user state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        fetchProfile(currentUser.uid);
      } else {
        setIsLoading(false); // Stop loading if no one is logged in
        setProfile(DEFAULT_PROFILE); // Reset profile data on logout
      }
    });
    return () => unsubscribe();
  }, []);

  // Fetch data using the dynamic user ID
  const fetchProfile = async (uid) => {
    try {
      const docRef = doc(db, "users", uid);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        setProfile(docSnap.data());
      } else {
        setProfile(DEFAULT_PROFILE);
      }
    } catch (error) {
      console.error("Error fetching document:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateField = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const addExperience = () => {
    setProfile((prev) => ({
      ...prev,
      experiences: [...prev.experiences, { ...EMPTY_EXPERIENCE }],
    }));
    setSaved(false);
  };

  const updateExperience = (index, field, value) => {
    setProfile((prev) => {
      const updated = [...prev.experiences];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, experiences: updated };
    });
    setSaved(false);
  };

  const removeExperience = (index) => {
    setProfile((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((_, i) => i !== index),
    }));
    setSaved(false);
  };

  // Write data to Firestore using dynamic user ID
  const handleSave = async () => {
    if (!user) {
      alert("Please sign in to save your profile!");
      return;
    }
    
    try {
      const docRef = doc(db, "users", user.uid);
      await setDoc(docRef, profile);
      
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error("Error saving document:", error);
      alert("Failed to save to cloud. Check console for details.");
    }
  };

  // Compute a simple "profile completeness" percentage
  const completionFields = [
    profile.name, profile.headline, profile.email,
    profile.skills, profile.summary,
    profile.experiences?.length > 0 ? "yes" : "",
  ];
  const completionPct = Math.round(
    (completionFields.filter(Boolean).length / completionFields.length) * 100
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 size={40} className="animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">

        {/* Auth Warning Banner */}
        {!user && (
          <div className="mb-8 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 flex items-start gap-3">
            <Info size={16} className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-800 dark:text-amber-300">Authentication Required</p>
              <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
                You are currently viewing a blank profile. Please sign in using the button in the navigation bar to save and sync your profile data securely to the cloud.
              </p>
            </div>
          </div>
        )}

        {/* Page Header */}
        <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <User size={28} className="text-indigo-500" />
              My Profile
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Build your digital resume. This data is synced securely to your cloud account.
            </p>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={!user}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-sm ${
              !user ? "bg-gray-300 dark:bg-gray-800 text-gray-500 cursor-not-allowed" : 
              saved
                ? "bg-green-500 text-white"
                : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/20 hover:-translate-y-0.5"
            }`}
          >
            {saved ? (
              <><CheckCircle size={16} /> Saved to Cloud!</>
            ) : (
              <><Save size={16} /> Save Profile</>
            )}
          </button>
        </div>

        {/* Completion Progress Bar */}
        <div className="mb-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-medium text-gray-700 dark:text-gray-300">Profile Completeness</span>
            <span className={`font-semibold ${
              completionPct >= 80 ? "text-green-600 dark:text-green-400" :
              completionPct >= 50 ? "text-amber-600 dark:text-amber-400" :
              "text-red-600 dark:text-red-400"
            }`}>{completionPct}%</span>
          </div>
          <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-500 ${
                completionPct >= 80 ? "bg-green-500" :
                completionPct >= 50 ? "bg-amber-500" : "bg-indigo-500"
              }`}
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        <div className="space-y-5">

          {/* ── Section 1: Personal Info ─────────────────────────────────── */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
            <h2 className="font-display font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-5">
              <User size={18} className="text-indigo-500" /> Personal Info
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Full Name"
                  placeholder="e.g. Jane Doe"
                  value={profile.name}
                  onChange={(v) => updateField("name", v)}
                />
                <InputField
                  label="Email"
                  placeholder="e.g. jane@example.com"
                  type="email"
                  value={profile.email}
                  onChange={(v) => updateField("email", v)}
                />
              </div>
              <TextAreaField
                label="Professional Headline"
                placeholder="e.g. Machine Learning Engineer | Deep Learning & NLP Focus"
                value={profile.headline}
                onChange={(v) => updateField("headline", v)}
                rows={2}
                hint="Keyword-rich summary showcasing your focus"
              />
            </div>
          </div>

          {/* ── Section 2: Skills ────────────────────────────────────────── */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
            <h2 className="font-display font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-5">
              <Code2 size={18} className="text-indigo-500" /> Technical Skills
            </h2>
            <TextAreaField
              label="Skills (comma-separated)"
              placeholder="Python, PyTorch, TensorFlow, Scikit-Learn, Machine Learning, Deep Learning, FastAPI..."
              value={profile.skills}
              onChange={(v) => updateField("skills", v)}
              rows={3}
              hint="More keywords = higher ATS match potential"
            />

            {/* Live Skills Preview */}
            {profile.skills && (
              <div className="mt-3 flex flex-wrap gap-2">
                {profile.skills
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 rounded-md text-xs font-medium bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800"
                    >
                      {skill}
                    </span>
                  ))}
              </div>
            )}
          </div>

          {/* ── Section 3: Summary ───────────────────────────────────────── */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
            <h2 className="font-display font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-5">
              <Briefcase size={18} className="text-indigo-500" /> Professional Summary
            </h2>
            <TextAreaField
              label="Summary / Objective"
              placeholder="Machine Learning and Deep Learning enthusiast with experience in building AI pipelines and scalable software solutions..."
              value={profile.summary}
              onChange={(v) => updateField("summary", v)}
              rows={5}
              hint="This text is used directly in ATS scoring"
            />
          </div>

          {/* ── Section 4: Education ─────────────────────────────────────── */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
            <h2 className="font-display font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-5">
              Education
            </h2>
            <TextAreaField
              label="Education Details"
              placeholder="B.Tech Information Technology...&#10;Relevant coursework: Artificial Intelligence, Deep Learning..."
              value={profile.education}
              onChange={(v) => updateField("education", v)}
              rows={4}
            />
          </div>

          {/* ── Section 5: Experience ────────────────────────────────────── */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Briefcase size={18} className="text-indigo-500" /> Work & Project Experience
              </h2>
              <button
                onClick={addExperience}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-sm font-medium transition-colors border border-indigo-100 dark:border-indigo-800"
              >
                <Plus size={14} /> Add Entry
              </button>
            </div>

            {profile.experiences.length === 0 ? (
              <div className="text-center py-8 text-gray-400 dark:text-gray-600">
                <Briefcase size={32} className="mx-auto mb-2 opacity-40" />
                <p className="text-sm">No experience entries yet. Click "Add Entry" to add your history.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {profile.experiences.map((exp, idx) => (
                  <ExperienceEntry
                    key={idx}
                    entry={exp}
                    index={idx}
                    onChange={updateExperience}
                    onRemove={removeExperience}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Save Button (bottom) */}
          <div className="flex justify-end pb-4">
            <button
              onClick={handleSave}
              disabled={!user}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all shadow-sm ${
                !user ? "bg-gray-300 dark:bg-gray-800 text-gray-500 cursor-not-allowed" : 
                saved
                  ? "bg-green-500 text-white"
                  : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/20 hover:-translate-y-0.5"
              }`}
            >
              {saved ? <><CheckCircle size={16} /> Saved to Cloud!</> : <><Save size={16} /> Save Profile</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
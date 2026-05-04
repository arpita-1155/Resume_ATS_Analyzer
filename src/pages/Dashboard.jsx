import { useState, useRef, useCallback } from "react";
import {
  Upload, FileText, Loader2, CheckCircle, XCircle,
  AlertCircle, RotateCcw, ChevronDown, Sparkles,
} from "lucide-react";

// ── Circular Progress Bar Component ─────────────────────────────────────────
// Uses SVG stroke-dashoffset trick to animate a circular arc
function CircularProgress({ score }) {
  const radius = 72;
  const stroke = 10;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  // Dynamic color based on score thresholds (common ATS benchmarks)
  const getColor = (s) => {
    if (s >= 75) return { stroke: "#22c55e", text: "#16a34a", label: "Excellent Match", bg: "text-green-600 dark:text-green-400" };
    if (s >= 55) return { stroke: "#f59e0b", text: "#d97706", label: "Good Match",      bg: "text-amber-600 dark:text-amber-400" };
    return          { stroke: "#ef4444", text: "#dc2626", label: "Needs Work",       bg: "text-red-600 dark:text-red-400" };
  };

  const colors = getColor(score);
  const viewSize = (radius + stroke) * 2 + 4;
  const center = viewSize / 2;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        width={viewSize}
        height={viewSize}
        viewBox={`0 0 ${viewSize} ${viewSize}`}
        className="drop-shadow-lg"
      >
        {/* Track (grey background circle) */}
        <circle
          cx={center} cy={center} r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-gray-200 dark:text-gray-700"
        />
        {/* Progress arc */}
        <circle
          cx={center} cy={center} r={radius}
          fill="none"
          stroke={colors.stroke}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          // Start arc from top (12 o'clock position)
          transform={`rotate(-90 ${center} ${center})`}
          style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)" }}
        />
        {/* Score text */}
        <text
          x={center} y={center - 6}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="28"
          fontWeight="bold"
          fontFamily="Syne, sans-serif"
          fill={colors.text}
        >
          {score}%
        </text>
        {/* Label text */}
        <text
          x={center} y={center + 20}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="11"
          fill="#9ca3af"
          fontFamily="DM Sans, sans-serif"
        >
          ATS Match Score
        </text>
      </svg>
      <span className={`text-sm font-semibold ${colors.bg}`}>
        {colors.label}
      </span>
    </div>
  );
}

// ── Keyword Tag Component ─────────────────────────────────────────────────────
function KeywordTag({ word, type }) {
  const styles = {
    matched: "bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800",
    missing: "bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium border ${styles[type]}`}>
      {word}
    </span>
  );
}

// ── Score Interpretation Card ────────────────────────────────────────────────
function ScoreGuide({ score }) {
  let message, recommendation;
  if (score >= 75) {
    message = "Your resume is highly aligned with this job description.";
    recommendation = "Tip: Apply with confidence. Focus on customizing your cover letter.";
  } else if (score >= 55) {
    message = "Your resume has decent overlap but can be improved.";
    recommendation = "Tip: Add the missing keywords naturally throughout your resume bullet points.";
  } else {
    message = "Your resume needs significant tailoring for this role.";
    recommendation = "Tip: Rewrite your summary section using language directly from the job description.";
  }
  return (
    <div className="mt-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
      <p className="text-sm text-gray-700 dark:text-gray-300">{message}</p>
      <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">{recommendation}</p>
    </div>
  );
}

// ── Main Dashboard Page ──────────────────────────────────────────────────────
export default function Dashboard() {
  const [jobDescription, setJobDescription] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const fileInputRef = useRef(null);
  const resultsRef = useRef(null);

  // ── Drag and Drop Handlers ─────────────────────────────────────────────────
  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file && file.type === "application/pdf") {
      setResumeFile(file);
      setError(null);
    } else {
      setError("Only PDF files are accepted. Please drop a valid PDF.");
    }
  }, []);

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setResumeFile(file);
      setError(null);
    }
  };

  // ── Analysis Submission ────────────────────────────────────────────────────
  const handleAnalyze = async () => {
    // Client-side validation
    if (!jobDescription.trim() || jobDescription.trim().length < 50) {
      setError("Please paste a full job description (at least 50 characters).");
      return;
    }
    if (!resumeFile) {
      setError("Please upload your resume PDF.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResults(null);

    try {
      // Build multipart/form-data payload
      const formData = new FormData();
      formData.append("file", resumeFile);
      formData.append("job_description", jobDescription);

      const response = await fetch("http://localhost:8000/analyze", {
        method: "POST",
        body: formData,
        // DO NOT set Content-Type header — let browser set it with boundary
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Server error: ${response.status}`);
      }

      const data = await response.json();
      setResults(data);

      // Smooth scroll to results
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);

    } catch (err) {
      if (err.message.includes("Failed to fetch")) {
        setError("Cannot connect to the AI backend. Ensure the FastAPI server is running on port 8000.");
      } else {
        setError(err.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ── Reset Handler ──────────────────────────────────────────────────────────
  const handleReset = () => {
    setJobDescription("");
    setResumeFile(null);
    setResults(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">

        {/* Page Header */}
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <Sparkles size={28} className="text-indigo-500" />
            Resume Analyzer
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Paste a job description and upload your resume to get your ATS match score.
          </p>
        </div>

        {/* Main Grid: Inputs (left) + Results (right) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* ── LEFT PANEL: Inputs ─────────────────────────────────────────── */}
          <div className="space-y-5">

            {/* Job Description Textarea */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-5">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                1. Paste Job Description
              </label>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                rows={10}
                placeholder="Copy and paste the full job description here, including requirements, responsibilities, and qualifications. The more complete the text, the more accurate the analysis..."
                className="w-full text-sm text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-3 placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-600 resize-none scrollbar-thin transition-colors"
              />
              <div className="flex justify-between items-center mt-2">
                <p className="text-xs text-gray-400">
                  {jobDescription.length} characters · {jobDescription.trim().split(/\s+/).filter(Boolean).length} words
                </p>
                {jobDescription.length > 0 && (
                  <button
                    onClick={() => setJobDescription("")}
                    className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* PDF Upload */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-5">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                2. Upload Resume PDF
              </label>

              {/* Drag-and-Drop Zone */}
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`cursor-pointer border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
                  dragActive
                    ? "border-indigo-400 bg-indigo-50 dark:bg-indigo-900/30"
                    : resumeFile
                    ? "border-green-400 bg-green-50 dark:bg-green-900/20"
                    : "border-gray-200 dark:border-gray-600 hover:border-indigo-300 dark:hover:border-indigo-600 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleFileSelect}
                  className="hidden"
                />

                {resumeFile ? (
                  <div className="flex flex-col items-center gap-2">
                    <CheckCircle size={32} className="text-green-500" />
                    <p className="text-sm font-semibold text-green-700 dark:text-green-400">
                      {resumeFile.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {(resumeFile.size / 1024).toFixed(1)} KB · Click to replace
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <Upload size={32} className="text-gray-400" />
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      {dragActive ? "Drop it here!" : "Drag & drop your PDF"}
                    </p>
                    <p className="text-xs text-gray-400">or click to browse · PDF only</p>
                  </div>
                )}
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 animate-fade-in">
                <AlertCircle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleAnalyze}
                disabled={isLoading || !resumeFile || !jobDescription.trim()}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm transition-all shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 hover:-translate-y-0.5 active:translate-y-0"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles size={16} />
                    Analyze Now
                  </>
                )}
              </button>

              {(results || resumeFile || jobDescription) && (
                <button
                  onClick={handleReset}
                  className="px-4 py-3.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                  title="Reset all"
                >
                  <RotateCcw size={16} />
                </button>
              )}
            </div>
          </div>

          {/* ── RIGHT PANEL: Results ───────────────────────────────────────── */}
          <div ref={resultsRef} className="min-h-[400px]">

            {/* Loading State */}
            {isLoading && (
              <div className="h-full flex flex-col items-center justify-center gap-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-10 animate-fade-in">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full border-4 border-indigo-100 dark:border-indigo-900" />
                  <div className="absolute inset-0 w-20 h-20 rounded-full border-4 border-transparent border-t-indigo-600 animate-spin" />
                </div>
                <div className="text-center">
                  <p className="font-display font-semibold text-gray-900 dark:text-white">
                    Processing...
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Vectorizing documents · Computing similarity
                  </p>
                </div>
              </div>
            )}

            {/* Empty State */}
            {!isLoading && !results && (
              <div className="h-full flex flex-col items-center justify-center gap-3 bg-white dark:bg-gray-800 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700 p-10 text-center">
                <FileText size={40} className="text-gray-300 dark:text-gray-600" />
                <p className="font-semibold text-gray-400 dark:text-gray-600">
                  Results will appear here
                </p>
                <p className="text-sm text-gray-400 dark:text-gray-600 max-w-xs">
                  Paste a job description, upload your resume PDF, and click Analyze Now.
                </p>
                <ChevronDown size={20} className="text-gray-300 dark:text-gray-600 mt-2 animate-bounce" />
              </div>
            )}

            {/* Results State */}
            {!isLoading && results && (
              <div className="space-y-5 animate-slide-up">

                {/* Score Card */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-6 text-center">
                  <h2 className="font-display text-lg font-bold text-gray-900 dark:text-white mb-5">
                    ATS Match Score
                  </h2>
                  <CircularProgress score={results.ats_score} />
                  <ScoreGuide score={results.ats_score} />

                  {/* Document Stats */}
                  <div className="grid grid-cols-2 gap-3 mt-4">
                    <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/50 text-center">
                      <p className="text-xs text-gray-500">Resume Words</p>
                      <p className="text-base font-bold text-gray-900 dark:text-white mt-0.5">
                        {results.resume_word_count?.toLocaleString()}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/50 text-center">
                      <p className="text-xs text-gray-500">JD Words</p>
                      <p className="text-base font-bold text-gray-900 dark:text-white mt-0.5">
                        {results.jd_word_count?.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Matched Keywords */}
                {results.matched_keywords?.length > 0 && (
                  <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <CheckCircle size={16} className="text-green-500" />
                      <h3 className="font-display font-semibold text-gray-900 dark:text-white">
                        Matched Keywords
                      </h3>
                      <span className="ml-auto text-xs font-medium px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400">
                        {results.matched_keywords.length}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {results.matched_keywords.map((word) => (
                        <KeywordTag key={word} word={word} type="matched" />
                      ))}
                    </div>
                  </div>
                )}

                {/* Missing Keywords */}
                {results.missing_keywords?.length > 0 && (
                  <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <XCircle size={16} className="text-red-500" />
                      <h3 className="font-display font-semibold text-gray-900 dark:text-white">
                        Missing Keywords
                      </h3>
                      <span className="ml-auto text-xs font-medium px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400">
                        {results.missing_keywords.length}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mb-3">
                      These high-weight JD terms are missing from your resume. Add them naturally to improve your score.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {results.missing_keywords.map((word) => (
                        <KeywordTag key={word} word={word} type="missing" />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
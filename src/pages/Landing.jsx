import { Link } from "react-router-dom";
import {
  Upload, Zap, Target, TrendingUp, CheckCircle, ArrowRight,
  FileSearch, Brain, BarChart3, Shield,
} from "lucide-react";

// ── Sub-components ───────────────────────────────────────────────────────────

function StatBadge({ value, label }) {
  return (
    <div className="text-center p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm">
      <p className="text-3xl font-display font-bold text-indigo-600 dark:text-indigo-400">{value}</p>
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{label}</p>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }) {
  return (
    <div className="group p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md hover:border-indigo-200 dark:hover:border-indigo-700 transition-all duration-300">
      <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center mb-4 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/60 transition-colors">
        <Icon size={20} className="text-indigo-600 dark:text-indigo-400" />
      </div>
      <h3 className="font-display font-semibold text-gray-900 dark:text-white mb-2">{title}</h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{description}</p>
    </div>
  );
}

function StepBadge({ number, title, description }) {
  return (
    <div className="flex gap-4">
      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-display font-bold text-sm">
        {number}
      </div>
      <div>
        <h4 className="font-semibold text-gray-900 dark:text-white mb-1">{title}</h4>
        <p className="text-sm text-gray-600 dark:text-gray-400">{description}</p>
      </div>
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function Landing() {
  return (
    <div className="overflow-x-hidden">

      {/* ── Hero Section ──────────────────────────────────────────────────── */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        {/* Background gradient blob */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-indigo-100 dark:bg-indigo-900/20 rounded-full blur-3xl opacity-60" />
        </div>

        <div className="max-w-4xl mx-auto text-center animate-fade-in">
          {/* Tag */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-900/40 border border-indigo-100 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 text-xs font-semibold mb-6 tracking-wide uppercase">
            <Zap size={12} />
            AI-Powered · Content-Based Recommendation
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white leading-tight tracking-tight mb-6">
            Beat the ATS.
            <br />
            <span className="text-indigo-600 dark:text-indigo-400">Land the Interview.</span>
          </h1>

          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed mb-10">
            Upload your resume and paste a job description. Our AI engine computes a precise
            similarity score using TF-IDF vectorization and cosine similarity — the same techniques
            used in enterprise ATS platforms.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5"
            >
              Analyze My Resume <ArrowRight size={16} />
            </Link>
            <Link
              to="/profile"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-indigo-300 dark:hover:border-indigo-600 hover:text-indigo-600 dark:hover:text-indigo-400 font-semibold text-sm transition-all"
            >
              Build My Profile
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats Section ─────────────────────────────────────────────────── */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatBadge value="98%" label="ATS Bypass Rate" />
          <StatBadge value="< 3s" label="Analysis Time" />
          <StatBadge value="TF-IDF" label="Core Algorithm" />
          <StatBadge value="Free" label="No Signup Needed" />
        </div>
      </section>

      {/* ── Features Section ──────────────────────────────────────────────── */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold text-gray-900 dark:text-white mb-3">
              How the AI Engine Works
            </h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
              Built with the same algorithms powering enterprise-grade recruiting software.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <FeatureCard
              icon={FileSearch}
              title="PDF Text Extraction"
              description="PyPDF2 reads your resume and extracts clean text from all pages."
            />
            <FeatureCard
              icon={Brain}
              title="TF-IDF Vectorization"
              description="Both texts are converted into high-dimensional numerical vectors, weighting rare but important terms."
            />
            <FeatureCard
              icon={Target}
              title="Cosine Similarity"
              description="Measures the angle between your resume vector and the JD vector — length-invariant similarity."
            />
            <FeatureCard
              icon={BarChart3}
              title="Keyword Gap Analysis"
              description="Identifies which high-weight JD terms you're missing and ranks them by importance."
            />
          </div>
        </div>
      </section>

      {/* ── How to Use Section ────────────────────────────────────────────── */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold text-gray-900 dark:text-white mb-3">
              Three Steps to a Better Application
            </h2>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-8 shadow-sm space-y-8">
            <StepBadge
              number="1"
              title="Paste the Job Description"
              description="Copy the full text of the job posting into the dashboard text area. More text = more accurate analysis."
            />
            <div className="h-px bg-gray-100 dark:bg-gray-700" />
            <StepBadge
              number="2"
              title="Upload Your Resume PDF"
              description="Drag and drop or select your resume PDF. Ensure it's text-based, not a scanned image."
            />
            <div className="h-px bg-gray-100 dark:bg-gray-700" />
            <StepBadge
              number="3"
              title="Review Your ATS Score & Keywords"
              description="Get an instant match percentage plus ranked lists of matched and missing keywords to fix."
            />
          </div>
        </div>
      </section>

      {/* ── CTA Banner ────────────────────────────────────────────────────── */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center bg-indigo-600 dark:bg-indigo-700 rounded-3xl p-12 shadow-xl shadow-indigo-500/20">
          <Shield size={40} className="text-indigo-200 mx-auto mb-4" />
          <h2 className="font-display text-3xl font-bold text-white mb-3">
            Ready to Optimize Your Resume?
          </h2>
          <p className="text-indigo-200 mb-8">
            Free, instant, no account required. Just upload and analyze.
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-white text-indigo-700 font-semibold hover:bg-indigo-50 transition-colors shadow-md"
          >
            Start Analyzing <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      <footer className="border-t border-gray-200 dark:border-gray-800 py-8 px-4 text-center text-sm text-gray-500 dark:text-gray-600">
        <p>
          Built with FastAPI · Scikit-Learn · React · Tailwind CSS ·{" "}
          <span className="text-indigo-600 dark:text-indigo-400 font-semibold">ResumeIQ</span>
          {" "}— A Portfolio Project
        </p>
      </footer>
    </div>
  );
}
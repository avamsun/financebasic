import { motion } from "framer-motion";
import { RefreshCcw, Send, Sparkles, Star } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ProgressRing } from "../components/ProgressRing";
import { gameCatalog, learningModules } from "../data/content";
import { useProgress } from "../context/ProgressContext";
import { getCompletionRate } from "../lib/progress";

const COMMUNITY_KEY = "finance-basics-community";

type SavedComment = {
  name: string;
  text: string;
  createdAt: string;
};

type CommunityState = {
  rating: number;
  comments: SavedComment[];
};

function loadCommunityState(): CommunityState {
  if (typeof window === "undefined") {
    return { rating: 0, comments: [] };
  }

  try {
    const raw = window.localStorage.getItem(COMMUNITY_KEY);
    if (!raw) {
      return { rating: 0, comments: [] };
    }

    const parsed = JSON.parse(raw) as Partial<CommunityState>;
    return {
      rating: typeof parsed.rating === "number" ? parsed.rating : 0,
      comments: Array.isArray(parsed.comments)
        ? parsed.comments.filter(
            (entry): entry is SavedComment =>
              typeof entry?.name === "string" &&
              typeof entry?.text === "string" &&
              typeof entry?.createdAt === "string",
          )
        : [],
    };
  } catch {
    return { rating: 0, comments: [] };
  }
}

function saveCommunityState(state: CommunityState) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(COMMUNITY_KEY, JSON.stringify(state));
}

export function ProgressPage() {
  const { progress, resetProgress } = useProgress();
  const completionRate = getCompletionRate(learningModules, gameCatalog, progress);
  const [community, setCommunity] = useState<CommunityState>(() => loadCommunityState());
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");

  useEffect(() => {
    saveCommunityState(community);
  }, [community]);

  const combinedComments = useMemo(
    () =>
      [...community.comments].sort((a, b) =>
        a.createdAt < b.createdAt ? 1 : -1,
      ),
    [community.comments],
  );

  function submitComment() {
    if (!name.trim() || !comment.trim()) {
      return;
    }

    setCommunity((current) => ({
      ...current,
      comments: [
        {
          name: name.trim(),
          text: comment.trim(),
          createdAt: new Date().toISOString(),
        },
        ...current.comments,
      ],
    }));
    setName("");
    setComment("");
  }

  return (
    <motion.div
      className="page-stack"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
    >
      <section className="community-hero">
        <div className="community-hero-copy">
          <span className="eyebrow">Community Finale</span>
          <h1>You made it through the finance run.</h1>
          <p>
            Leave a rating, drop a note, and wrap the run with a quick check-in.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="section-inner community-top-grid">
          <div className="community-card">
            <div className="card-head">
              <span className="eyebrow">Progress celebration</span>
              <Sparkles size={18} />
            </div>
            <div className="community-stat-grid">
              <div>
                <strong>{progress.completedModules.length}</strong>
                <span>Topics complete</span>
              </div>
              <div>
                <strong>{Object.keys(progress.gameScores).length}</strong>
                <span>Games cleared</span>
              </div>
              <div>
                <strong>{progress.completedApplications.length}</strong>
                <span>Apply stages done</span>
              </div>
              <div>
                <strong>{progress.totalPoints}</strong>
                <span>Total points</span>
              </div>
            </div>
          </div>

          <ProgressRing
            value={completionRate}
            label={`Level ${progress.currentLevel}`}
            hint="This tracks learn, play, and real-life application stages."
          />
        </div>
      </section>

      <section className="section">
        <div className="section-inner reset-row">
          <div className="community-card">
            <div className="card-head">
              <span className="eyebrow">Star rating</span>
              <Star size={18} />
            </div>
            <h2>How did the experience feel?</h2>
            <div className="star-row" role="radiogroup" aria-label="Rate this site">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  className={value <= community.rating ? "star-button star-on" : "star-button"}
                  onClick={() =>
                    setCommunity((current) => ({ ...current, rating: value }))
                  }
                  aria-label={`Rate ${value} star${value > 1 ? "s" : ""}`}
                >
                  <Star size={20} fill={value <= community.rating ? "currentColor" : "none"} />
                </button>
              ))}
            </div>
            <p className="muted-copy">
              Saved locally, so you can leave a rating without creating an account.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-inner community-two-col">
          <div className="community-card">
            <div className="card-head">
              <span className="eyebrow">Comment section</span>
              <Send size={18} />
            </div>
            <h2>Drop a quick note</h2>
            <div className="form-grid">
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
                className="text-input"
              />
              <textarea
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="What clicked? What should get even better?"
                className="text-area"
                rows={4}
              />
              <button type="button" className="primary-button" onClick={submitComment}>
                Save comment
                <Send size={18} />
              </button>
            </div>
          </div>

          <div className="community-card">
            <div className="card-head">
              <span className="eyebrow">Recent feedback</span>
            </div>
            <div className="comment-stack">
              {combinedComments.length ? (
                combinedComments.map((entry) => (
                  <div key={`${entry.name}-${entry.createdAt}`} className="comment-card">
                    <strong>{entry.name}</strong>
                    <p>{entry.text}</p>
                  </div>
                ))
              ) : (
                <p className="muted-copy">No saved comments yet. Be the first one.</p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-inner reset-row">
          <div className="community-card">
            <div className="card-head">
              <span className="eyebrow">Replay</span>
              <RefreshCcw size={18} />
            </div>
            <p>Want a clean run from the start? Reset the local progress and go again.</p>
            <button type="button" className="secondary-button" onClick={resetProgress}>
              <RefreshCcw size={18} />
              Reset progress
            </button>
          </div>
        </div>
      </section>
    </motion.div>
  );
}

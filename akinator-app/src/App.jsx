import { useState, useEffect, useRef } from "react";

// ─── Initial Character Database ─────────────────────────────────────────────
const INITIAL_DB = [
  { name: "Harry Potter", fictional: 1, male: 1, human: 1, hero: 1, magic: 1, royal: 0, villain: 0, animal: 0, modern: 0, book: 1 },
  { name: "Hermione Granger", fictional: 1, male: 0, human: 1, hero: 1, magic: 1, royal: 0, villain: 0, animal: 0, modern: 0, book: 1 },
  { name: "Voldemort", fictional: 1, male: 1, human: 1, hero: 0, magic: 1, royal: 0, villain: 1, animal: 0, modern: 0, book: 1 },
  { name: "Gandalf", fictional: 1, male: 1, human: 0, hero: 1, magic: 1, royal: 0, villain: 0, animal: 0, modern: 0, book: 1 },
  { name: "Darth Vader", fictional: 1, male: 1, human: 1, hero: 0, magic: 0, royal: 0, villain: 1, animal: 0, modern: 1, book: 0 },
  { name: "Luke Skywalker", fictional: 1, male: 1, human: 1, hero: 1, magic: 0, royal: 0, villain: 0, animal: 0, modern: 1, book: 0 },
  { name: "Sherlock Holmes", fictional: 1, male: 1, human: 1, hero: 1, magic: 0, royal: 0, villain: 0, animal: 0, modern: 0, book: 1 },
  { name: "Iron Man", fictional: 1, male: 1, human: 1, hero: 1, magic: 0, royal: 0, villain: 0, animal: 0, modern: 1, book: 0 },
  { name: "Wonder Woman", fictional: 1, male: 0, human: 0, hero: 1, magic: 0, royal: 1, villain: 0, animal: 0, modern: 1, book: 0 },
  { name: "The Joker", fictional: 1, male: 1, human: 1, hero: 0, magic: 0, royal: 0, villain: 1, animal: 0, modern: 1, book: 0 },
  { name: "Simba", fictional: 1, male: 1, human: 0, hero: 1, magic: 0, royal: 1, villain: 0, animal: 1, modern: 0, book: 0 },
  { name: "Scar", fictional: 1, male: 1, human: 0, hero: 0, magic: 0, royal: 1, villain: 1, animal: 1, modern: 0, book: 0 },
  { name: "Elsa", fictional: 1, male: 0, human: 1, hero: 1, magic: 1, royal: 1, villain: 0, animal: 0, modern: 1, book: 0 },
  { name: "Maleficent", fictional: 1, male: 0, human: 1, hero: 0, magic: 1, royal: 1, villain: 1, animal: 0, modern: 0, book: 0 },
  { name: "Spiderman", fictional: 1, male: 1, human: 1, hero: 1, magic: 0, royal: 0, villain: 0, animal: 0, modern: 1, book: 0 },
  { name: "Batman", fictional: 1, male: 1, human: 1, hero: 1, magic: 0, royal: 0, villain: 0, animal: 0, modern: 1, book: 0 },
  { name: "Frodo Baggins", fictional: 1, male: 1, human: 0, hero: 1, magic: 0, royal: 0, villain: 0, animal: 0, modern: 0, book: 1 },
  { name: "Sauron", fictional: 1, male: 1, human: 0, hero: 0, magic: 1, royal: 1, villain: 1, animal: 0, modern: 0, book: 1 },
  { name: "Daenerys", fictional: 1, male: 0, human: 1, hero: 1, magic: 0, royal: 1, villain: 0, animal: 0, modern: 0, book: 1 },
  { name: "Tyrion Lannister", fictional: 1, male: 1, human: 1, hero: 1, magic: 0, royal: 0, villain: 0, animal: 0, modern: 0, book: 1 },
  { name: "Thanos", fictional: 1, male: 1, human: 0, hero: 0, magic: 0, royal: 0, villain: 1, animal: 0, modern: 1, book: 0 },
  { name: "Shrek", fictional: 1, male: 1, human: 0, hero: 1, magic: 0, royal: 0, villain: 0, animal: 0, modern: 1, book: 0 },
  { name: "Dumbledore", fictional: 1, male: 1, human: 1, hero: 1, magic: 1, royal: 0, villain: 0, animal: 0, modern: 0, book: 1 },
  { name: "Dracula", fictional: 1, male: 1, human: 0, hero: 0, magic: 1, royal: 1, villain: 1, animal: 0, modern: 0, book: 1 },
  { name: "Mulan", fictional: 1, male: 0, human: 1, hero: 1, magic: 0, royal: 0, villain: 0, animal: 0, modern: 0, book: 0 },
];

const FEATURES = [
  { key: "fictional", question: "Is your character fictional?" },
  { key: "male", question: "Is your character male?" },
  { key: "human", question: "Is your character human?" },
  { key: "hero", question: "Is your character a hero or protagonist?" },
  { key: "magic", question: "Does your character have magical powers?" },
  { key: "royal", question: "Is your character of royal lineage or rules a kingdom?" },
  { key: "villain", question: "Is your character a villain?" },
  { key: "animal", question: "Is your character an animal?" },
  { key: "modern", question: "Is your character from a modern-day setting?" },
  { key: "book", question: "Is your character from a book?" },
];

// ─── CART Decision Tree ──────────────────────────────────────────────────────
function gini(groups, classes) {
  const totalSamples = groups.reduce((s, g) => s + g.length, 0);
  let score = 0;
  for (const group of groups) {
    const size = group.length;
    if (size === 0) continue;
    let p = 0;
    for (const cls of classes) {
      const count = group.filter(r => r.name === cls).length;
      p += (count / size) ** 2;
    }
    score += (1 - p) * (size / totalSamples);
  }
  return score;
}

function splitByFeature(rows, feature) {
  const left = rows.filter(r => r[feature] === 1);
  const right = rows.filter(r => r[feature] === 0);
  return { left, right };
}

function bestSplit(rows) {
  const classes = rows.map(r => r.name);
  let bestFeature = null, bestGini = Infinity, bestLeft = [], bestRight = [];
  for (const f of FEATURES) {
    const { left, right } = splitByFeature(rows, f.key);
    if (left.length === 0 || right.length === 0) continue;
    const g = gini([left, right], classes);
    if (g < bestGini) {
      bestGini = g;
      bestFeature = f.key;
      bestLeft = left;
      bestRight = right;
    }
  }
  return { feature: bestFeature, gini: bestGini, left: bestLeft, right: bestRight };
}

function buildTree(rows, depth = 0, maxDepth = 12) {
  if (rows.length === 0) return { type: "leaf", prediction: null, rows };
  if (rows.length === 1 || depth >= maxDepth) {
    return { type: "leaf", prediction: rows[0].name, rows };
  }
  // Check if all same name
  const allSame = rows.every(r => r.name === rows[0].name);
  if (allSame) return { type: "leaf", prediction: rows[0].name, rows };

  const split = bestSplit(rows);
  if (!split.feature) {
    // Can't split further - majority vote
    const freq = {};
    rows.forEach(r => { freq[r.name] = (freq[r.name] || 0) + 1; });
    const prediction = Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0];
    return { type: "leaf", prediction, rows };
  }

  return {
    type: "node",
    feature: split.feature,
    gini: split.gini,
    left: buildTree(split.left, depth + 1, maxDepth),
    right: buildTree(split.right, depth + 1, maxDepth),
    rows,
  };
}

// ─── Main App ────────────────────────────────────────────────────────────────
export default function Akinator() {
  const [db, setDb] = useState(INITIAL_DB);
  const [tree, setTree] = useState(null);
  const [phase, setPhase] = useState("home"); // home | playing | guess | learn | result
  const [currentNode, setCurrentNode] = useState(null);
  const [answers, setAnswers] = useState({});
  const [questionHistory, setQuestionHistory] = useState([]);
  const [guess, setGuess] = useState(null);
  const [guessCorrect, setGuessCorrect] = useState(null);
  const [newCharName, setNewCharName] = useState("");
  const [newCharFeatures, setNewCharFeatures] = useState({});
  const [learnStep, setLearnStep] = useState(0);
  const [charCount, setCharCount] = useState(INITIAL_DB.length);
  const [floatAnim, setFloatAnim] = useState(false);
  const crystalRef = useRef(null);

  useEffect(() => {
    const t = buildTree(db);
    setTree(t);
  }, [db]);

  useEffect(() => {
    const interval = setInterval(() => setFloatAnim(f => !f), 2000);
    return () => clearInterval(interval);
  }, []);

  const startGame = () => {
    const t = buildTree(db);
    setTree(t);
    setCurrentNode(t);
    setAnswers({});
    setQuestionHistory([]);
    setGuess(null);
    setGuessCorrect(null);
    setPhase("playing");
  };

  const handleAnswer = (val) => {
    const node = currentNode;
    const feature = node.feature;
    const newAnswers = { ...answers, [feature]: val };
    setAnswers(newAnswers);
    setQuestionHistory(h => [...h, { feature, question: FEATURES.find(f => f.key === feature).question, answer: val }]);

    const next = val === 1 ? node.left : node.right;

    if (next.type === "leaf") {
      if (next.prediction) {
        setGuess(next.prediction);
        setPhase("guess");
      } else {
        setPhase("learn");
        setLearnStep(0);
        setNewCharFeatures({});
      }
    } else {
      setCurrentNode(next);
    }
  };

  const handleGuessResult = (correct) => {
    setGuessCorrect(correct);
    if (correct) {
      setPhase("result");
    } else {
      setPhase("learn");
      setLearnStep(0);
      setNewCharFeatures({});
    }
  };

  const handleLearnFeature = (key, val) => {
    const updated = { ...newCharFeatures, [key]: val };
    setNewCharFeatures(updated);
    if (learnStep + 1 < FEATURES.length) {
      setLearnStep(s => s + 1);
    } else {
      // Finalize new character
      if (newCharName.trim()) {
        const newChar = { name: newCharName.trim(), ...updated };
        setDb(prev => [...prev, newChar]);
        setCharCount(c => c + 1);
      }
      setPhase("result");
    }
  };

  const reset = () => {
    setPhase("home");
    setCurrentNode(null);
    setAnswers({});
    setQuestionHistory([]);
    setGuess(null);
    setGuessCorrect(null);
    setNewCharName("");
    setNewCharFeatures({});
    setLearnStep(0);
  };

  const questionNum = questionHistory.length + 1;
  const currentQuestion = currentNode?.type === "node"
    ? FEATURES.find(f => f.key === currentNode.feature)
    : null;

  return (
    <div style={styles.root}>
      {/* Background */}
      <div style={styles.bg}>
        <div style={styles.bgOrb1} />
        <div style={styles.bgOrb2} />
        <div style={styles.bgOrb3} />
        <div style={styles.stars} />
      </div>

      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.logo}>🔮 Akinator</div>
          <div style={styles.dbBadge}>{charCount} characters</div>
        </div>

        {/* HOME */}
        {phase === "home" && (
          <div style={styles.card}>
            <div style={{ ...styles.crystal, animation: "float 3s ease-in-out infinite" }}>🔮</div>
            <h1 style={styles.title}>Think of a Character</h1>
            <p style={styles.subtitle}>I will read your mind using the power of decision trees.<br />
              <span style={styles.subtitleSmall}>Powered by Gini-based CART • {db.length} characters in my mind</span>
            </p>
            <button style={styles.btnPrimary} onClick={startGame}>
              Play Now
            </button>
            <div style={styles.techNote}>
              <span style={styles.techBadge}>CART</span>
              <span style={styles.techBadge}>Gini Impurity</span>
              <span style={styles.techBadge}>Binary Split</span>
              <span style={styles.techBadge}>Self-Learning</span>
            </div>
          </div>
        )}

        {/* PLAYING */}
        {phase === "playing" && currentQuestion && (
          <div style={styles.card}>
            <div style={styles.progressBar}>
              <div style={{ ...styles.progressFill, width: `${Math.min((questionNum / 12) * 100, 100)}%` }} />
            </div>
            <div style={styles.qNum}>Question {questionNum}</div>
            <div style={styles.crystal}>🔮</div>
            <h2 style={styles.question}>{currentQuestion.question}</h2>
            <div style={styles.answerRow}>
              <button style={{ ...styles.btnYes }} onClick={() => handleAnswer(1)}>Yes</button>
              <button style={{ ...styles.btnNo }} onClick={() => handleAnswer(0)}>No</button>
            </div>
            {questionHistory.length > 0 && (
              <div style={styles.historyBox}>
                <div style={styles.historyTitle}>My deductions so far…</div>
                {questionHistory.map((h, i) => (
                  <div key={i} style={styles.historyItem}>
                    <span style={styles.historyQ}>{h.question}</span>
                    <span style={h.answer === 1 ? styles.historyYes : styles.historyNo}>
                      {h.answer === 1 ? "✓ Yes" : "✗ No"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* GUESS */}
        {phase === "guess" && (
          <div style={styles.card}>
            <div style={styles.crystal}>🎯</div>
            <div style={styles.guessLabel}>Is your character…</div>
            <div style={styles.guessName}>{guess}</div>
            <div style={styles.guessRow}>
              <button style={styles.btnYes} onClick={() => handleGuessResult(true)}>Yes!</button>
              <button style={styles.btnNo} onClick={() => handleGuessResult(false)}>No…</button>
            </div>
          </div>
        )}

        {/* LEARN */}
        {phase === "learn" && (
          <div style={styles.card}>
            {learnStep === 0 && !newCharName ? (
              <>
                <div style={styles.crystal}>🧠</div>
                <h2 style={styles.title}>I don't know this one!</h2>
                <p style={styles.subtitle}>Help me learn. What is your character's name?</p>
                <input
                  style={styles.input}
                  placeholder="Character name…"
                  value={newCharName}
                  onChange={e => setNewCharName(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && newCharName.trim() && setLearnStep(0.5)}
                />
                <button
                  style={{ ...styles.btnPrimary, opacity: newCharName.trim() ? 1 : 0.5 }}
                  disabled={!newCharName.trim()}
                  onClick={() => setLearnStep(0.5)}
                >
                  Continue →
                </button>
              </>
            ) : (
              <>
                <div style={styles.crystal}>📚</div>
                <div style={styles.qNum}>Teaching me about <strong>{newCharName}</strong></div>
                <div style={styles.progressBar}>
                  <div style={{ ...styles.progressFill, width: `${(learnStep / FEATURES.length) * 100}%` }} />
                </div>
                <h2 style={styles.question}>{FEATURES[learnStep === 0.5 ? 0 : Math.floor(learnStep)].question}</h2>
                <div style={styles.answerRow}>
                  <button style={styles.btnYes} onClick={() => handleLearnFeature(FEATURES[Math.floor(learnStep === 0.5 ? 0 : learnStep)].key, 1)}>Yes</button>
                  <button style={styles.btnNo} onClick={() => handleLearnFeature(FEATURES[Math.floor(learnStep === 0.5 ? 0 : learnStep)].key, 0)}>No</button>
                </div>
              </>
            )}
          </div>
        )}

        {/* RESULT */}
        {phase === "result" && (
          <div style={styles.card}>
            {guessCorrect ? (
              <>
                <div style={styles.crystal}>🎉</div>
                <h2 style={styles.title}>I got it right!</h2>
                <div style={styles.guessName}>{guess}</div>
                <p style={styles.subtitle}>My decision tree correctly identified your character!</p>
              </>
            ) : (
              <>
                <div style={styles.crystal}>📖</div>
                <h2 style={styles.title}>Knowledge Acquired!</h2>
                <div style={styles.guessName}>{newCharName}</div>
                <p style={styles.subtitle}>I've added this character to my database. I'll know them next time!</p>
                <div style={styles.dbBadge} style={{ margin: "0 auto 1rem", fontSize: "1rem", padding: "0.4rem 1rem" }}>
                  Database: {db.length + (newCharName ? 1 : 0)} characters
                </div>
              </>
            )}
            <button style={styles.btnPrimary} onClick={startGame}>Play Again</button>
            <button style={{ ...styles.btnSecondary }} onClick={reset}>Home</button>
          </div>
        )}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700;900&family=Raleway:wght@300;400;600&display=swap');
        @keyframes float { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-14px) scale(1.05)} }
        @keyframes pulse { 0%,100%{opacity:0.6} 50%{opacity:1} }
        @keyframes orb1 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(40px,-30px) scale(1.1)} }
        @keyframes orb2 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(-50px,40px)} }
        @keyframes orb3 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(30px,50px)} }
        @keyframes shimmer { 0%{opacity:0.3} 50%{opacity:0.8} 100%{opacity:0.3} }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}

const styles = {
  root: {
    minHeight: "100vh",
    background: "#0a0015",
    fontFamily: "'Raleway', sans-serif",
    color: "#e8d5ff",
    position: "relative",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  },
  bg: {
    position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
  },
  bgOrb1: {
    position: "absolute", width: 500, height: 500,
    background: "radial-gradient(circle, rgba(120,40,200,0.25) 0%, transparent 70%)",
    top: "-100px", left: "-100px",
    animation: "orb1 8s ease-in-out infinite",
    borderRadius: "50%",
  },
  bgOrb2: {
    position: "absolute", width: 400, height: 400,
    background: "radial-gradient(circle, rgba(60,0,140,0.3) 0%, transparent 70%)",
    bottom: "-80px", right: "-80px",
    animation: "orb2 10s ease-in-out infinite",
    borderRadius: "50%",
  },
  bgOrb3: {
    position: "absolute", width: 300, height: 300,
    background: "radial-gradient(circle, rgba(200,80,255,0.12) 0%, transparent 70%)",
    top: "50%", left: "50%", transform: "translate(-50%,-50%)",
    animation: "orb3 12s ease-in-out infinite",
    borderRadius: "50%",
  },
  stars: {
    position: "absolute", inset: 0,
    backgroundImage: `radial-gradient(1px 1px at 20% 30%, rgba(255,255,255,0.6) 0%, transparent 100%),
      radial-gradient(1px 1px at 80% 10%, rgba(255,255,255,0.4) 0%, transparent 100%),
      radial-gradient(1px 1px at 50% 70%, rgba(255,255,255,0.5) 0%, transparent 100%),
      radial-gradient(1px 1px at 10% 80%, rgba(255,255,255,0.3) 0%, transparent 100%),
      radial-gradient(1px 1px at 70% 50%, rgba(255,255,255,0.4) 0%, transparent 100%),
      radial-gradient(1px 1px at 35% 15%, rgba(255,255,255,0.6) 0%, transparent 100%),
      radial-gradient(1px 1px at 90% 90%, rgba(255,255,255,0.3) 0%, transparent 100%)`,
  },
  container: {
    position: "relative", zIndex: 1,
    maxWidth: 560,
    margin: "0 auto",
    padding: "1.5rem 1rem",
    width: "100%",
  },
  header: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    marginBottom: "2rem",
  },
  logo: {
    fontFamily: "'Cinzel', serif",
    fontSize: "1.6rem", fontWeight: 900,
    color: "#c084fc",
    textShadow: "0 0 20px rgba(192,132,252,0.6)",
    letterSpacing: "0.05em",
  },
  dbBadge: {
    background: "rgba(120,40,200,0.3)",
    border: "1px solid rgba(192,132,252,0.3)",
    borderRadius: "20px",
    padding: "0.3rem 0.8rem",
    fontSize: "0.8rem",
    color: "#c084fc",
  },
  card: {
    background: "rgba(20,5,40,0.8)",
    border: "1px solid rgba(192,132,252,0.2)",
    borderRadius: "24px",
    padding: "2.5rem 2rem",
    backdropFilter: "blur(20px)",
    boxShadow: "0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(120,40,200,0.15), inset 0 1px 0 rgba(255,255,255,0.08)",
    textAlign: "center",
  },
  crystal: {
    fontSize: "4rem",
    animation: "float 3s ease-in-out infinite",
    display: "block",
    marginBottom: "1rem",
  },
  title: {
    fontFamily: "'Cinzel', serif",
    fontSize: "1.8rem",
    fontWeight: 700,
    margin: "0 0 0.75rem",
    color: "#e8d5ff",
    textShadow: "0 0 30px rgba(192,132,252,0.5)",
  },
  subtitle: {
    color: "rgba(200,180,255,0.7)",
    lineHeight: 1.7,
    marginBottom: "1.5rem",
    fontSize: "0.95rem",
  },
  subtitleSmall: {
    fontSize: "0.8rem",
    color: "rgba(160,130,220,0.6)",
  },
  btnPrimary: {
    display: "block", width: "100%",
    background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 50%, #7c3aed 100%)",
    backgroundSize: "200% 100%",
    color: "#fff",
    border: "none",
    borderRadius: "14px",
    padding: "1rem 2rem",
    fontSize: "1.1rem",
    fontFamily: "'Cinzel', serif",
    fontWeight: 700,
    cursor: "pointer",
    marginBottom: "1rem",
    boxShadow: "0 4px 20px rgba(124,58,237,0.5)",
    transition: "all 0.3s ease",
    letterSpacing: "0.05em",
  },
  btnSecondary: {
    display: "block", width: "100%",
    background: "transparent",
    color: "rgba(200,180,255,0.6)",
    border: "1px solid rgba(192,132,252,0.3)",
    borderRadius: "14px",
    padding: "0.8rem",
    fontSize: "0.95rem",
    cursor: "pointer",
    fontFamily: "'Raleway', sans-serif",
  },
  techNote: {
    display: "flex", flexWrap: "wrap", gap: "0.5rem", justifyContent: "center",
    marginTop: "0.5rem",
  },
  techBadge: {
    background: "rgba(124,58,237,0.2)",
    border: "1px solid rgba(192,132,252,0.3)",
    borderRadius: "20px",
    padding: "0.2rem 0.7rem",
    fontSize: "0.7rem",
    color: "#c084fc",
    letterSpacing: "0.05em",
  },
  progressBar: {
    width: "100%", height: 4,
    background: "rgba(255,255,255,0.1)",
    borderRadius: 2, overflow: "hidden",
    marginBottom: "1.5rem",
  },
  progressFill: {
    height: "100%",
    background: "linear-gradient(90deg, #7c3aed, #c084fc)",
    borderRadius: 2,
    transition: "width 0.4s ease",
    boxShadow: "0 0 10px rgba(192,132,252,0.6)",
  },
  qNum: {
    fontSize: "0.8rem", letterSpacing: "0.15em",
    color: "rgba(192,132,252,0.6)",
    textTransform: "uppercase",
    marginBottom: "0.5rem",
  },
  question: {
    fontFamily: "'Cinzel', serif",
    fontSize: "1.25rem",
    fontWeight: 700,
    margin: "0 0 2rem",
    lineHeight: 1.5,
    color: "#e8d5ff",
  },
  answerRow: {
    display: "flex", gap: "1rem", marginBottom: "1.5rem",
  },
  btnYes: {
    flex: 1,
    background: "linear-gradient(135deg, #065f46, #10b981)",
    color: "#fff",
    border: "none",
    borderRadius: "14px",
    padding: "1rem",
    fontSize: "1.1rem",
    fontFamily: "'Cinzel', serif",
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 4px 15px rgba(16,185,129,0.3)",
    transition: "transform 0.15s",
  },
  btnNo: {
    flex: 1,
    background: "linear-gradient(135deg, #7f1d1d, #ef4444)",
    color: "#fff",
    border: "none",
    borderRadius: "14px",
    padding: "1rem",
    fontSize: "1.1rem",
    fontFamily: "'Cinzel', serif",
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 4px 15px rgba(239,68,68,0.3)",
    transition: "transform 0.15s",
  },
  historyBox: {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(192,132,252,0.15)",
    borderRadius: "12px",
    padding: "1rem",
    textAlign: "left",
    maxHeight: 180,
    overflowY: "auto",
  },
  historyTitle: {
    fontSize: "0.7rem",
    textTransform: "uppercase",
    letterSpacing: "0.1em",
    color: "rgba(192,132,252,0.5)",
    marginBottom: "0.5rem",
  },
  historyItem: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "0.3rem 0",
    borderBottom: "1px solid rgba(255,255,255,0.04)",
    fontSize: "0.82rem",
  },
  historyQ: { color: "rgba(200,180,255,0.7)", flex: 1 },
  historyYes: { color: "#10b981", fontWeight: 700, marginLeft: "0.5rem" },
  historyNo: { color: "#ef4444", fontWeight: 700, marginLeft: "0.5rem" },
  guessLabel: {
    fontSize: "0.9rem", color: "rgba(192,132,252,0.6)",
    textTransform: "uppercase", letterSpacing: "0.15em",
    marginBottom: "0.5rem",
  },
  guessName: {
    fontFamily: "'Cinzel', serif",
    fontSize: "2.5rem", fontWeight: 900,
    color: "#c084fc",
    textShadow: "0 0 30px rgba(192,132,252,0.7)",
    margin: "0.5rem 0 1.5rem",
  },
  guessRow: {
    display: "flex", gap: "1rem",
  },
  input: {
    width: "100%",
    background: "rgba(255,255,255,0.07)",
    border: "1px solid rgba(192,132,252,0.3)",
    borderRadius: "12px",
    padding: "0.9rem 1rem",
    color: "#e8d5ff",
    fontSize: "1rem",
    fontFamily: "'Raleway', sans-serif",
    marginBottom: "1rem",
    outline: "none",
  },
};

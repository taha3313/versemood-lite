import { useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

const EMOJI_MAP = {
  joy: "😊",
  anger: "😠",
  sadness: "😢",
  love: "❤️",
  fear: "😨",
  surprise: "😮",
};

function App() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await axios.post("http://127.0.0.1:8000/predict", { text });
      setResult(res.data);
    } catch (err) {
      console.error(err);
      alert("Error connecting to backend");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 text-center">
      <h1 className="text-3xl font-semibold mb-6 text-indigo-400">
        VerseMood-Lite 🎭
      </h1>

      <form onSubmit={handleSubmit}>
        <textarea
          className="w-full p-3 rounded-lg bg-gray-800 text-gray-100 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          rows="3"
          placeholder="Type a quote or short text..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        ></textarea>

        <button
          type="submit"
          disabled={loading}
          className="mt-4 w-full py-2 bg-indigo-500 hover:bg-indigo-600 rounded-lg transition-all font-medium disabled:opacity-50"
        >
          {loading ? "Analyzing..." : "Analyze Emotion"}
        </button>
      </form>

      <AnimatePresence>
        {result && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.4 }}
            className="mt-6 bg-gray-800 p-5 rounded-xl shadow-lg border border-gray-700"
          >
            <div className="text-5xl mb-2">
              {EMOJI_MAP[result.emotion.toLowerCase()] || "🤔"}
            </div>
            <h2 className="text-2xl font-semibold capitalize">
              {result.emotion}
            </h2>
            <p className="text-sm text-gray-400 mb-3">
              Confidence: {(result.confidence * 100).toFixed(1)}%
            </p>

            <div className="w-full bg-gray-700 h-3 rounded-full overflow-hidden">
              <motion.div
                className="h-3 bg-indigo-500"
                initial={{ width: 0 }}
                animate={{ width: `${result.confidence * 100}%` }}
                transition={{ duration: 0.6 }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="mt-8 text-gray-500 text-xs">
        Built with ❤️ using FastAPI & Hugging Face
      </footer>
    </div>
  );
}

export default App;
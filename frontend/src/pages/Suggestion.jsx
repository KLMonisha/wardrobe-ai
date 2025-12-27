import { useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import axios from 'axios';

function Suggestion() {
  const location = useLocation();
  const navigate = useNavigate();
  const [outfit, setOutfit] = useState(location.state?.outfit || 'No suggestion available');
  const [mood] = useState(location.state?.mood || '');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  
  // NEW: Image generation state
  const [outfitImage, setOutfitImage] = useState(null);
  const [generatingImage, setGeneratingImage] = useState(false);

  const handleRegenerate = async () => {
    setLoading(true);
    setOutfitImage(null); // Clear previous image
    try {
      const response = await axios.post('http://localhost:5000/api/regenerate-outfit');
      setOutfit(response.data.outfit);
    } catch (error) {
      alert('Error regenerating outfit');
    } finally {
      setLoading(false);
    }
  };

  // NEW: Generate outfit image
const handleGenerateImage = async () => {
  setGeneratingImage(true);
  try {
    const response = await axios.post('http://localhost:5000/api/generate-outfit-image', {
      outfit: outfit,
      mood: mood
    });
    
    setOutfitImage(response.data);
  } catch (error) {
    alert('Error: ' + (error.response?.data?.error || error.message));
  } finally {
    setGeneratingImage(false);
  }
};

// Update the display section:
{outfitImage && (
  <div style={{marginTop: '25px'}}>
    {outfitImage.type === 'html' && (
      <div dangerouslySetInnerHTML={{ __html: outfitImage.html }} />
    )}
  </div>
)}

  const handleFeedback = () => {
    if (feedback.trim()) {
      alert('Thank you for your feedback! 💜');
      setFeedback('');
      setShowFeedback(false);
    }
  };

  return (
    <div className="page-container">
      <div className="content-card large">
        <h1 className="title">Your Perfect Outfit ✨</h1>
        
        <div className="outfit-display">
          <p>{outfit}</p>
        </div>

        <div className="button-row">
          <button onClick={handleRegenerate} className="action-btn regenerate" disabled={loading}>
            {loading ? '🔄 Generating...' : '🔄 Regenerate'}
          </button>
          <button onClick={handleGenerateImage} className="action-btn generate-image" disabled={generatingImage}>
            {generatingImage ? '🎨 Creating...' : '🎨 Visualize Outfit'}
          </button>
        </div>

        {outfitImage && (
          <div className="image-container">
            <h3 className="image-title">Your Outfit Visualization</h3>
            <img src={outfitImage} alt="Generated outfit" className="outfit-image" />
          </div>
        )}

        <div className="button-row" style={{marginTop: '15px'}}>
          <button onClick={() => setShowFeedback(!showFeedback)} className="action-btn feedback">
            💬 Feedback
          </button>
        </div>

        {showFeedback && (
          <div className="feedback-section">
            <textarea
              placeholder="How was the suggestion? Share your thoughts..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              className="textarea-field"
            />
            <button onClick={handleFeedback} className="submit-feedback-btn">
              Submit Feedback
            </button>
          </div>
        )}

        <button onClick={() => navigate('/upload')} className="secondary-btn">
          ← Try Another Outfit
        </button>
      </div>

      <style jsx>{`
        .page-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #ffd1dc 0%, #e0c3fc 50%, #d4f1f4 100%);
          padding: 20px;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        .content-card {
          background: white;
          padding: 40px;
          border-radius: 30px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.1);
          width: 100%;
        }

        .content-card.large {
          max-width: 800px;
        }

        .title {
          font-size: 2rem;
          margin: 0 0 30px 0;
          color: #2d3748;
          text-align: center;
          font-weight: 700;
        }

        .outfit-display {
          background: linear-gradient(135deg, #faf5ff 0%, #f0f9ff 100%);
          padding: 30px;
          border-radius: 20px;
          margin-bottom: 25px;
          min-height: 180px;
          border: 2px solid #e9d5ff;
        }

        .outfit-display p {
          font-size: 1.1rem;
          line-height: 1.8;
          color: #2d3748;
          margin: 0;
          white-space: pre-wrap;
        }

        .button-row {
          display: flex;
          gap: 15px;
        }

        .action-btn {
          flex: 1;
          padding: 15px;
          font-size: 1rem;
          color: white;
          border: none;
          border-radius: 15px;
          cursor: pointer;
          font-weight: 600;
          transition: transform 0.2s;
        }

        .action-btn:hover:not(:disabled) {
          transform: translateY(-2px);
        }

        .action-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .action-btn.regenerate {
          background: linear-gradient(135deg, #b794f6 0%, #fbc2eb 100%);
        }

        .action-btn.generate-image {
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
        }

        .action-btn.feedback {
          background: linear-gradient(135deg, #6ee7b7 0%, #9ae6b4 100%);
        }

        .image-container {
          margin: 25px 0;
          text-align: center;
          animation: fadeIn 0.5s ease-in;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .image-title {
          font-size: 1.3rem;
          color: #2d3748;
          margin-bottom: 15px;
          font-weight: 600;
        }

        .outfit-image {
          max-width: 100%;
          height: auto;
          border-radius: 20px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.15);
          border: 3px solid #e9d5ff;
        }

        .feedback-section {
          margin: 20px 0;
        }

        .textarea-field {
          width: 100%;
          min-height: 100px;
          padding: 15px 20px;
          font-size: 1rem;
          border: 2px solid #e2e8f0;
          border-radius: 15px;
          margin-bottom: 15px;
          box-sizing: border-box;
          font-family: inherit;
          resize: vertical;
        }

        .textarea-field:focus {
          outline: none;
          border-color: #6ee7b7;
        }

        .submit-feedback-btn {
          width: 100%;
          padding: 12px;
          background: linear-gradient(135deg, #6ee7b7 0%, #9ae6b4 100%);
          color: white;
          border: none;
          border-radius: 15px;
          cursor: pointer;
          font-size: 1rem;
          font-weight: 600;
          transition: transform 0.2s;
        }

        .submit-feedback-btn:hover {
          transform: translateY(-2px);
        }

        .secondary-btn {
          width: 100%;
          padding: 15px;
          background: #f7fafc;
          color: #2d3748;
          border: 2px solid #e2e8f0;
          border-radius: 15px;
          cursor: pointer;
          font-size: 1rem;
          font-weight: 600;
          transition: all 0.2s;
          margin-top: 20px;
        }

        .secondary-btn:hover {
          background: #edf2f7;
          border-color: #cbd5e0;
        }
      `}</style>
    </div>
  );
}

export default Suggestion;
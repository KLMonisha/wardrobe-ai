import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Upload() {
  const navigate = useNavigate();
  const [inputType, setInputType] = useState('image');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [manualText, setManualText] = useState('');
  const [mood, setMood] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileSelect = (e) => {
    setSelectedFiles(Array.from(e.target.files));
  };

  const handleSubmit = async () => {
    if (!mood.trim()) {
      alert('Please enter your mood/setting!');
      return;
    }

    if (inputType === 'image' && selectedFiles.length === 0) {
      alert('Please upload at least one image!');
      return;
    }

    if (inputType === 'text' && !manualText.trim()) {
      alert('Please describe your wardrobe!');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('mood', mood);
      formData.append('inputType', inputType);

      if (inputType === 'image') {
        selectedFiles.forEach(file => formData.append('images', file));
      } else {
        formData.append('wardrobeText', manualText);
      }

      const response = await axios.post(
  'http://localhost:5000/api/generate-outfit',
  formData,
  {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  }
);

      navigate('/suggestion', { state: { outfit: response.data.outfit, mood, inputType, wardrobeText: manualText } });
    } catch (error) {
      alert('Error: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="content-card large">
        <h1 className="title">Tell me about your wardrobe ✨</h1>
        
        <div className="toggle-container">
          <button
            onClick={() => setInputType('image')}
            className={`toggle-btn ${inputType === 'image' ? 'active' : ''}`}
          >
            📷 Upload Images
          </button>
          <button
            onClick={() => setInputType('text')}
            className={`toggle-btn ${inputType === 'text' ? 'active' : ''}`}
          >
            ✍️ Manual Entry
          </button>
        </div>

        {inputType === 'image' ? (
          <div className="upload-zone">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileSelect}
              id="fileInput"
              style={{ display: 'none' }}
            />
            <label htmlFor="fileInput" className="upload-label">
              <div className="upload-icon">📸</div>
              <p>{selectedFiles.length > 0 ? `${selectedFiles.length} image(s) selected` : 'Click to upload wardrobe images'}</p>
            </label>
          </div>
        ) : (
          <textarea
            placeholder="Describe your wardrobe items&#10;e.g., blue jeans, white t-shirt, black jacket..."
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            className="textarea-field"
          />
        )}

        <input
          type="text"
          placeholder="What's your mood/setting? (e.g., casual office, date night...)"
          value={mood}
          onChange={(e) => setMood(e.target.value)}
          className="input-field"
        />

        <button onClick={handleSubmit} className="primary-btn" disabled={loading}>
          {loading ? '✨ Generating...' : '✨ Generate Outfit'}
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
          max-width: 700px;
        }

        .title {
          font-size: 2rem;
          margin: 0 0 30px 0;
          color: #2d3748;
          text-align: center;
          font-weight: 700;
        }

        .toggle-container {
          display: flex;
          gap: 15px;
          margin-bottom: 30px;
        }

        .toggle-btn {
          flex: 1;
          padding: 15px;
          border: 2px solid #e2e8f0;
          background: white;
          border-radius: 15px;
          cursor: pointer;
          font-size: 1rem;
          transition: all 0.3s;
        }

        .toggle-btn.active {
          background: linear-gradient(135deg, #b794f6 0%, #fbc2eb 100%);
          color: white;
          border-color: transparent;
        }

        .upload-zone {
          margin-bottom: 25px;
        }

        .upload-label {
          display: block;
          padding: 50px 30px;
          border: 3px dashed #cbd5e0;
          border-radius: 20px;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s;
          background: #f7fafc;
        }

        .upload-label:hover {
          border-color: #b794f6;
          background: #faf5ff;
        }

        .upload-icon {
          font-size: 3rem;
          margin-bottom: 10px;
        }

        .textarea-field {
          width: 100%;
          min-height: 130px;
          padding: 15px 20px;
          font-size: 1rem;
          border: 2px solid #e2e8f0;
          border-radius: 15px;
          margin-bottom: 25px;
          box-sizing: border-box;
          font-family: inherit;
          resize: vertical;
        }

        .textarea-field:focus {
          outline: none;
          border-color: #b794f6;
        }

        .input-field {
          width: 100%;
          padding: 15px 20px;
          font-size: 1rem;
          border: 2px solid #e2e8f0;
          border-radius: 15px;
          margin-bottom: 25px;
          box-sizing: border-box;
        }

        .input-field:focus {
          outline: none;
          border-color: #b794f6;
        }

        .primary-btn {
          width: 100%;
          padding: 15px;
          font-size: 1.2rem;
          background: linear-gradient(135deg, #b794f6 0%, #fbc2eb 100%);
          color: white;
          border: none;
          border-radius: 15px;
          cursor: pointer;
          font-weight: 600;
          transition: transform 0.2s;
        }

        .primary-btn:hover:not(:disabled) {
          transform: translateY(-2px);
        }

        .primary-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}

export default Upload;
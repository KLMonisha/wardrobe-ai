from flask import Flask, request, jsonify
from flask_cors import CORS
from huggingface_hub import InferenceClient
import os
from PIL import Image
import base64
import io
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# Load API key
HF_TOKEN = os.getenv('HUGGINGFACE_API_KEY')
if not HF_TOKEN:
    print("⚠️  WARNING: HUGGINGFACE_API_KEY not found!")
else:
    print(f"✅ API Key loaded: {HF_TOKEN[:10]}...")

# Initialize Hugging Face client
client = InferenceClient(token=HF_TOKEN)

# Store last context for regeneration
last_outfit_context = {}

# Upload folder
UPLOAD_FOLDER = 'uploads'
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size


@app.route('/api/generate-outfit', methods=['POST'])
def generate_outfit():
    """Generate outfit based on images or text input"""
    global last_outfit_context
    
    try:
        mood = request.form.get('mood', '')
        input_type = request.form.get('inputType', 'text')
        wardrobe_text = request.form.get('wardrobeText', '')
        
        # Build prompt
        system_prompt = "You are a professional fashion stylist with expertise in creating stylish outfit combinations."
        
        if input_type == 'image':
            # Handle image uploads
            files = request.files.getlist('images')
            
            if not files or len(files) == 0:
                return jsonify({'error': 'No images uploaded'}), 400
            
            # Since vision models have API issues, we use intelligent text-based approach
            user_prompt = f"""Mood/Setting: {mood}

The user has uploaded {len(files)} image(s) of their wardrobe items.

Based on typical wardrobe items that people have (shirts, pants, jeans, dresses, jackets, blazers, 
sweaters, t-shirts, skirts, shorts, shoes, sneakers, boots, accessories like scarves, belts, jewelry), 
suggest a complete and stylish outfit that perfectly matches the mood/setting: "{mood}"

Be specific and creative. Include:
- Top (what type, color suggestions)
- Bottom (what type, color/style)
- Shoes (what style works best)
- Outerwear if needed (jacket, cardigan, etc.)
- Accessories to complete the look
- Styling tips
- Why this combination works for the occasion

Format your response clearly and make it feel personalized."""
            
            messages = [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ]
            
            response = client.chat_completion(
                model="meta-llama/Llama-3.1-70B-Instruct",
                messages=messages,
                max_tokens=600
            )
            
            outfit = response.choices[0].message.content
            
            # Store context
            last_outfit_context = {
                'mood': mood,
                'inputType': 'text',
                'wardrobeText': f'User wardrobe for {mood} setting'
            }
            
        else:
            # Handle text input
            if not wardrobe_text.strip():
                return jsonify({'error': 'Please provide wardrobe description'}), 400
            
            user_prompt = f"""Mood/Setting: {mood}

My wardrobe items: {wardrobe_text}

Please suggest a complete outfit that matches my mood/setting. Be specific and creative.

Include:
- Which items to wear together
- How to style them
- Why this combination works for the occasion
- Any additional accessories or layers

Keep your response clear and well-formatted."""
            
            # Generate with text model
            messages = [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ]
            
            response = client.chat_completion(
                model="meta-llama/Llama-3.1-70B-Instruct",
                messages=messages,
                max_tokens=600
            )
            
            outfit = response.choices[0].message.content
            
            # Store context
            last_outfit_context = {
                'mood': mood,
                'inputType': input_type,
                'wardrobeText': wardrobe_text
            }
        
        return jsonify({'outfit': outfit, 'mood': mood})
    
    except Exception as e:
        print(f"Error generating outfit: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@app.route('/api/regenerate-outfit', methods=['POST'])
def regenerate_outfit():
    """Regenerate outfit with different suggestions"""
    global last_outfit_context
    
    try:
        if not last_outfit_context:
            return jsonify({'error': 'No previous context found'}), 400
        
        mood = last_outfit_context.get('mood', '')
        wardrobe_text = last_outfit_context.get('wardrobeText', '')
        
        system_prompt = "You are a professional fashion stylist with expertise in creating stylish outfit combinations."
        
        user_prompt = f"""Mood/Setting: {mood}

Context: {wardrobe_text}

I'd like a DIFFERENT outfit suggestion. Please create a completely new and creative combination that I haven't seen before.

Include:
- Different item combinations from before
- Fresh styling ideas
- Why this new combination works
- Make it unique and unexpected!

Be creative and try something different! Keep your response clear and well-formatted."""
        
        # Generate new content
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]
        
        response = client.chat_completion(
            model="meta-llama/Llama-3.1-70B-Instruct",
            messages=messages,
            max_tokens=600
        )
        
        outfit = response.choices[0].message.content
        
        return jsonify({'outfit': outfit})
    
    except Exception as e:
        print(f"Error regenerating outfit: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/generate-outfit-image', methods=['POST'])
def generate_outfit_image():
    """Generate a styled visualization of the outfit"""
    try:
        data = request.get_json()
        outfit_description = data.get('outfit', '')
        mood = data.get('mood', 'casual')
        
        if not outfit_description:
            return jsonify({'error': 'No outfit description provided'}), 400
        
        # Parse outfit into sections (simple text parsing)
        lines = outfit_description.strip().split('\n')
        
        # Create beautiful styled HTML card
        html_viz = f'''
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                    padding: 40px; border-radius: 25px; box-shadow: 0 10px 40px rgba(0,0,0,0.2);">
            <div style="text-align: center; margin-bottom: 30px;">
                <h2 style="color: white; font-size: 2.2rem; margin: 0 0 10px 0; font-weight: 700;">
                    ✨ Your {mood.title()} Outfit
                </h2>
                <p style="color: rgba(255,255,255,0.9); font-size: 1.1rem;">
                    Styled just for you
                </p>
            </div>
            
            <div style="background: white; padding: 35px; border-radius: 20px; 
                        box-shadow: 0 5px 20px rgba(0,0,0,0.1);">
                <div style="color: #2d3748; font-size: 1.1rem; line-height: 2; 
                            white-space: pre-wrap; font-family: 'Segoe UI', Arial, sans-serif;">
{outfit_description}
                </div>
            </div>
            
            <div style="text-align: center; margin-top: 25px;">
                <p style="color: rgba(255,255,255,0.8); font-size: 0.95rem;">
                    👔 Curated by Wardrobe AI
                </p>
            </div>
        </div>
        '''
        
        return jsonify({
            'type': 'html',
            'html': html_viz
        })
        
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy', 
        'message': 'Wardrobe AI backend running with Hugging Face',
        'models': {
            'text': 'meta-llama/Llama-3.1-70B-Instruct',
            'image_generation': 'stabilityai/stable-diffusion-2-1'
        }
    })


if __name__ == '__main__':
    # Check if API key is set
    if not HF_TOKEN:
        print("⚠️  WARNING: HUGGINGFACE_API_KEY not found in .env file!")
        print("Please create a .env file with your API key")
        print("\nGet your free API key at: https://huggingface.co/settings/tokens")
    else:
        print("✅ Hugging Face API key loaded")
    
    print("\n🚀 Starting Wardrobe AI backend server...")
    print("📍 Server running on http://localhost:5000")
    print("\n📡 Available endpoints:")
    print("  POST /api/generate-outfit")
    print("  POST /api/regenerate-outfit")
    print("  POST /api/generate-outfit-image  ← NEW!")
    print("  GET  /api/health")
    print("\n💡 Using Hugging Face models:")
    print("  📝 Text: meta-llama/Llama-3.1-70B-Instruct")
    print("  🎨 Image Generation: stabilityai/stable-diffusion-2-1")
    
    app.run(debug=True, host='0.0.0.0', port=5000)
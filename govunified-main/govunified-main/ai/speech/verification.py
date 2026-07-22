import os
import numpy as np
import torch
import whisper
from .stt import get_model

def get_audio_embedding(audio_path: str) -> np.ndarray:
    """
    Extract a speaker embedding from an audio file using Whisper's encoder.
    """
    model = get_model()
    
    # Load audio (automatically resampled to 16kHz)
    audio = whisper.load_audio(audio_path)
    # Pad or trim to exactly 30s as Whisper expects
    audio = whisper.pad_or_trim(audio)
    
    # Compute log-Mel spectrogram and transfer to the model's device
    mel = whisper.log_mel_spectrogram(audio).to(model.device)
    
    with torch.no_grad():
        # Whisper model's encoder processes the log-Mel spectrogram
        # The output has shape (1, 1500, 512) for the base model
        encoder_output = model.encoder(mel.unsqueeze(0))
        # Mean pool over the sequence dimension (dim=1) to yield a 512-dim vector
        embedding = encoder_output.mean(dim=1).squeeze(0).cpu().numpy()
        
    # L2 normalize the embedding
    norm = np.linalg.norm(embedding)
    if norm > 0:
        embedding = embedding / norm
        
    return embedding

def verify_speaker(enrolled_embedding: np.ndarray, test_embedding: np.ndarray, threshold: float = 0.8) -> tuple[bool, float]:
    """
    Compare enrolled and test embeddings. Returns (is_match, confidence_score).
    """
    # Since both embeddings are normalized, cosine similarity is just the dot product
    similarity = float(np.dot(enrolled_embedding, test_embedding))
    
    # Map cosine similarity [-1, 1] to a [0, 1] confidence range
    confidence = (similarity + 1.0) / 2.0
    
    return similarity >= threshold, confidence

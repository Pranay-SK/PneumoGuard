from pathlib import Path
import json

import numpy as np
import tensorflow as tf


# --------------------------------------------------
# Paths
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = BASE_DIR / "model_files" / "pneumonia_cnn.keras"
CLASS_NAMES_PATH = BASE_DIR / "model_files" / "class_names.json"


# --------------------------------------------------
# Load CNN model
# --------------------------------------------------

model = tf.keras.models.load_model(MODEL_PATH)


# --------------------------------------------------
# Load class names
# --------------------------------------------------

with open(CLASS_NAMES_PATH, "r", encoding="utf-8") as file:
    class_names_data = json.load(file)


# Convert JSON keys to integer indices
CLASS_NAMES = {
    int(key): value
    for key, value in class_names_data.items()
}


# --------------------------------------------------
# Image settings
# --------------------------------------------------

IMAGE_SIZE = (224, 224)


# --------------------------------------------------
# Prediction function
# --------------------------------------------------

def predict_xray(xray_image):
    """
    Generate pneumonia prediction using
    Model 2 CNN.
    """

    # Get uploaded image path
    image_path = xray_image.image.path

    # Load image
    image = tf.keras.utils.load_img(
        image_path,
        target_size=IMAGE_SIZE
    )

    # Convert image to array
    image_array = tf.keras.utils.img_to_array(image)

    # Add batch dimension
    image_array = np.expand_dims(image_array, axis=0)

    # Generate prediction
    predictions = model.predict(
        image_array,
        verbose=0
    )[0]

    # Get predicted class index
    predicted_index = int(
        np.argmax(predictions)
    )

    predicted_class = CLASS_NAMES[predicted_index]

    # Confidence percentage
    confidence = float(
        predictions[predicted_index] * 100
    )

    # Individual probabilities
    normal_probability = float(
        predictions[0] * 100
    )

    bacterial_probability = float(
        predictions[1] * 100
    )

    viral_probability = float(
        predictions[2] * 100
    )

    return {
        "predicted_class": predicted_class,

        "confidence": round(confidence, 2),

        "normal_probability": round(
            normal_probability,
            2
        ),

        "bacterial_probability": round(
            bacterial_probability,
            2
        ),

        "viral_probability": round(
            viral_probability,
            2
        ),
    }
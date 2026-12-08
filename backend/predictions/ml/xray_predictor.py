"""PneumoGuard Model 2B (DenseNet121) X-ray inference and Grad-CAM.

Grad-CAM/contours indicate model attention only; they are NOT infection
segmentation or confirmed lesion boundaries.
"""

from pathlib import Path
import io
import json

import numpy as np
import tensorflow as tf
from PIL import Image, ImageDraw, UnidentifiedImageError


# ---------------------------------------------------------------------
# PATHS / CONFIGURATION
# ---------------------------------------------------------------------
BASE_DIR = Path(__file__).resolve().parent.parent.parent
MODEL_DIR = BASE_DIR / "model_files"
MODEL_PATH = MODEL_DIR / "PneumoGuard_Model2B_DenseNet121.keras"
CLASS_NAMES_PATH = MODEL_DIR / "class_names.json"

EXPECTED_CLASSES = ["NORMAL", "BACTERIAL", "VIRAL"]
IMG_SIZE = (224, 224)  # PIL order: width, height
# DenseNet121 conv4_block24_concat is a 14x14 feature map at 224x224 input.
GRADCAM_LAYER_NAME = "conv4_block24_concat"
OVERLAY_ALPHA = 0.38
CONTOUR_PERCENTILE = 84.0
MIN_CONTOUR_PIXELS = 3
MIN_CONTOUR_THRESHOLD = 0.42


# ---------------------------------------------------------------------
# LOAD CLASS NAMES AND MODEL ONCE AT DJANGO PROCESS STARTUP
# ---------------------------------------------------------------------
if not CLASS_NAMES_PATH.exists():
    raise FileNotFoundError(f"Class names file not found: {CLASS_NAMES_PATH}")

with open(CLASS_NAMES_PATH, "r", encoding="utf-8") as file:
    saved_classes = json.load(file)

if isinstance(saved_classes, list):
    CLASS_NAMES = saved_classes
elif isinstance(saved_classes, dict):
    CLASS_NAMES = [saved_classes[str(i)] for i in range(len(saved_classes))]
else:
    raise ValueError("Unsupported class_names.json format.")

if CLASS_NAMES != EXPECTED_CLASSES:
    raise ValueError(
        f"Unexpected class order in class_names.json: {CLASS_NAMES}. "
        f"Expected {EXPECTED_CLASSES}."
    )

if not MODEL_PATH.exists():
    raise FileNotFoundError(
        f"Model 2B not found: {MODEL_PATH}. Copy the exported .keras file "
        "into backend/predictions/model_files/."
    )

model = tf.keras.models.load_model(MODEL_PATH, compile=False)

if tuple(model.input_shape[1:]) != (224, 224, 3):
    raise ValueError(
        "Model 2B must accept RGB images shaped (224, 224, 3); "
        f"received {model.input_shape}."
    )
if int(model.output_shape[-1]) != 3:
    raise ValueError(f"Model 2B must output 3 classes; got {model.output_shape}.")

# Validate the named 14x14 feature layer. This is a spatial layer, not
# necessarily a Conv2D layer: DenseNet's concatenation output is suitable.
try:
    GRADCAM_LAYER = model.get_layer(GRADCAM_LAYER_NAME)
except ValueError as exc:
    raise ValueError(
        f"Grad-CAM layer '{GRADCAM_LAYER_NAME}' was not found in Model 2B. "
        "Inspect model.summary() and update GRADCAM_LAYER_NAME."
    ) from exc

if len(GRADCAM_LAYER.output.shape) != 4:
    raise ValueError(
        f"Grad-CAM layer must return a 4D feature map; got "
        f"{GRADCAM_LAYER.output.shape}."
    )

# The final Dense layer applies softmax. Its INPUT is the 256-dimensional
# feature vector, NOT the logits. Reconstruct the true pre-softmax logits
# from the Dense kernel/bias inside GradientTape (see calculate_gradcam).
classification_layer = model.layers[-1]
HAS_DENSE_SOFTMAX = (
    isinstance(classification_layer, tf.keras.layers.Dense)
    and classification_layer.units == len(CLASS_NAMES)
    and classification_layer.activation == tf.keras.activations.softmax
)

if HAS_DENSE_SOFTMAX:
    dense_features_tensor = classification_layer.input
else:
    dense_features_tensor = None

gradcam_outputs = [GRADCAM_LAYER.output, model.output]
if HAS_DENSE_SOFTMAX:
    gradcam_outputs.append(dense_features_tensor)

gradcam_model = tf.keras.Model(
    inputs=model.inputs,
    outputs=gradcam_outputs,
    name="pneumoguard_model2b_gradcam"
)


# ---------------------------------------------------------------------
# PREPROCESSING: MUST MATCH THE COLAB DENSENET121 TRAINING PIPELINE
# ---------------------------------------------------------------------
def preprocess_xray(xray_image):
    """Return (1,224,224,3) float32 tensor and original RGB PIL image.

    Colab training used RGB 224x224 images and
    tf.keras.applications.densenet.preprocess_input on 0..255 pixels.
    Do NOT divide by 255 before calling preprocess_input.
    """
    try:
        with Image.open(xray_image.image.path) as source:
            original_rgb = source.convert("RGB")
            model_rgb = original_rgb.resize(IMG_SIZE, Image.Resampling.BILINEAR)
            pixels = np.asarray(model_rgb, dtype=np.float32)
    except (FileNotFoundError, UnidentifiedImageError, OSError) as exc:
        raise ValueError(f"Uploaded X-ray could not be read: {exc}") from exc

    batch = np.expand_dims(pixels, axis=0)
    batch = tf.keras.applications.densenet.preprocess_input(batch)
    return tf.convert_to_tensor(batch, dtype=tf.float32), original_rgb


# ---------------------------------------------------------------------
# GRAD-CAM (LOGIT TARGET, NAMED 14x14 DENSENET FEATURE MAP)
# ---------------------------------------------------------------------

def calculate_gradcam(image_tensor):
    """Calculate Grad-CAM using the predicted class PRE-SOFTMAX logit."""
    with tf.GradientTape() as tape:
        outputs = gradcam_model(image_tensor, training=False)

        feature_maps = outputs[0]
        probabilities = outputs[1]
        class_index = tf.argmax(probabilities[0], output_type=tf.int32)

        if HAS_DENSE_SOFTMAX:
            dense_features = outputs[2]
            # IMPORTANT: classification_layer.input is a 256-D feature vector,
            # not logits. Apply the trained Dense kernel and bias to obtain
            # the actual 3 class logits while still inside GradientTape.
            logits = tf.linalg.matmul(
                dense_features, classification_layer.kernel
            )
            if classification_layer.use_bias:
                logits = tf.nn.bias_add(logits, classification_layer.bias)
                print("\n========== LOGIT VALIDATION ==========")
                print("Model probabilities:", probabilities.numpy())
                print("Reconstructed logits:", logits.numpy())
                print(
                    "Softmax of reconstructed logits:",
                    tf.nn.softmax(logits, axis=1).numpy()
                )
                print("Dense feature min:", tf.reduce_min(dense_features).numpy())
                print("Dense feature max:", tf.reduce_max(dense_features).numpy())
                print("Dense feature mean:", tf.reduce_mean(dense_features).numpy())
                print("=====================================\n")
            target_score = tf.gather(logits, class_index, axis=1)
        else:
            # For non-Dense-softmax architectures, use the selected class
            # probability as the differentiable target.
            target_score = tf.gather(probabilities, class_index, axis=1)

    gradients = tape.gradient(target_score, feature_maps)

    print("\\n========== GRAD-CAM DIAGNOSTICS ==========")
    print("Selected layer:", GRADCAM_LAYER_NAME)
    print("Predicted class:", int(class_index.numpy()))
    print("Probabilities:", probabilities.numpy())
    print("Target score:", target_score.numpy())
    print("Feature shape:", feature_maps.shape)

    if gradients is None:
        raise ValueError(
            "Grad-CAM gradients are disconnected from the selected feature layer."
        )

    grad_abs_max = float(tf.reduce_max(tf.abs(gradients)).numpy())
    print("Gradient absolute max:", grad_abs_max)

    if not np.isfinite(grad_abs_max) or grad_abs_max <= 1e-12:
        raise ValueError(
            "Grad-CAM gradient is zero. Verify the selected layer and "
            "the model's differentiable path to the class output."
        )

    channel_weights = tf.reduce_mean(
        gradients, axis=(1, 2), keepdims=True
    )
    cam = tf.reduce_sum(feature_maps * channel_weights, axis=-1)
    cam = tf.nn.relu(cam)[0]

    cam_max = float(tf.reduce_max(cam).numpy())
    if not np.isfinite(cam_max) or cam_max <= 1e-12:
        raise ValueError(
            "Grad-CAM is non-positive for this class. No reliable heatmap "
            "can be generated for this image."
        )

    cam = cam / cam_max
    print("Grad-CAM max after normalization:", float(tf.reduce_max(cam).numpy()))
    print("==========================================\\n")

    return (
        probabilities[0].numpy().astype(np.float32),
        cam.numpy().astype(np.float32),
    )


# VISUALIZATION HELPERS
# ---------------------------------------------------------------------
def _resize_heatmap(heatmap_small, size):
    """Resize feature map to original image size without changing image geometry."""
    heat = Image.fromarray(
        np.uint8(np.clip(heatmap_small, 0.0, 1.0) * 255.0), mode="L"
    )
    heat = heat.resize(size, Image.Resampling.BICUBIC)
    return np.asarray(heat, dtype=np.float32) / 255.0


def _attention_colormap(heatmap):
    """Create a smooth blue-cyan-yellow-red attention color map."""
    # Piecewise linear interpolation through RGB anchor colors.
    anchors_x = np.array([0.0, 0.25, 0.50, 0.75, 1.0], dtype=np.float32)
    anchors_rgb = np.array(
        [
            [0, 0, 90],       # low: deep blue
            [0, 110, 255],    # blue
            [0, 230, 190],    # cyan/green
            [255, 220, 0],    # yellow
            [210, 0, 0],      # high: red
        ],
        dtype=np.float32,
    )
    h = np.clip(heatmap, 0.0, 1.0)
    channels = [np.interp(h, anchors_x, anchors_rgb[:, c]) for c in range(3)]
    return np.stack(channels, axis=-1).astype(np.uint8)


def _get_attention_boundary(heatmap):
    """Return boundaries of sufficiently strong connected attention regions.

    Components are extracted on the native Grad-CAM grid (normally 14x14).
    This is a visualization of model attention, not a lesion segmentation.
    """
    heatmap = np.asarray(heatmap, dtype=np.float32)
    if heatmap.ndim != 2 or not np.all(np.isfinite(heatmap)):
        return np.zeros(heatmap.shape[-2:], dtype=bool)

    positive = heatmap[heatmap > 0.05]
    if positive.size == 0:
        return np.zeros_like(heatmap, dtype=bool)

    # Use an adaptive threshold but do not let it become so low that most
    # of the feature map is outlined.
    threshold = max(
        MIN_CONTOUR_THRESHOLD,
        float(np.percentile(positive, CONTOUR_PERCENTILE))
    )
    mask = heatmap >= threshold
    height, width = mask.shape
    visited = np.zeros_like(mask, dtype=bool)
    components = []

    # 8-connected component extraction without requiring OpenCV/SciPy.
    for y in range(height):
        for x in range(width):
            if not mask[y, x] or visited[y, x]:
                continue

            stack = [(y, x)]
            visited[y, x] = True
            component = []

            while stack:
                cy, cx = stack.pop()
                component.append((cy, cx))

                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        if dy == 0 and dx == 0:
                            continue
                        ny, nx = cy + dy, cx + dx
                        if (
                            0 <= ny < height
                            and 0 <= nx < width
                            and mask[ny, nx]
                            and not visited[ny, nx]
                        ):
                            visited[ny, nx] = True
                            stack.append((ny, nx))

            if len(component) >= MIN_CONTOUR_PIXELS:
                components.append(component)

    if not components:
        return np.zeros_like(mask, dtype=bool)

    kept = np.zeros_like(mask, dtype=bool)
    for component in components:
        for cy, cx in component:
            kept[cy, cx] = True

    # Extract the outer boundary of each retained region.
    padded = np.pad(kept, 1, mode="constant", constant_values=False)
    interior = (
        padded[1:-1, 1:-1]
        & padded[:-2, 1:-1]
        & padded[2:, 1:-1]
        & padded[1:-1, :-2]
        & padded[1:-1, 2:]
    )
    return kept & ~interior


def _draw_dotted_contour(image, heatmap):
    """Draw a yellow dotted contour around high-attention regions."""
    output = image.copy().convert("RGB")
    boundary_small = _get_attention_boundary(heatmap)

    if not np.any(boundary_small):
        return output

    # Nearest-neighbour enlargement preserves the boundary cells selected
    # on the actual Grad-CAM grid instead of inventing finer spatial detail.
    boundary_image = Image.fromarray(
        boundary_small.astype(np.uint8) * 255, mode="L"
    ).resize(output.size, Image.Resampling.NEAREST)

    boundary = np.asarray(boundary_image) > 0
    ys, xs = np.where(boundary)

    # Scale dot spacing/radius with the uploaded image dimensions.
    scale = max(1, int(round(min(output.size) / 500)))
    spacing = max(3, 4 * scale)
    radius = max(1, scale)

    draw = ImageDraw.Draw(output)
    for y, x in zip(ys, xs):
        if (x + y) % spacing <= radius:
            draw.ellipse(
                (x - radius, y - radius, x + radius, y + radius),
                fill=(255, 245, 0)
            )
    return output


def _encode_png(image):
    buffer = io.BytesIO()
    image.save(buffer, format="PNG", optimize=True)
    return buffer.getvalue()


def _blend_heatmap(original_rgb, heatmap):
    """Blend the resized attention map with the original RGB radiograph."""
    resized = _resize_heatmap(heatmap, original_rgb.size)
    colors = _attention_colormap(resized)
    base = np.asarray(original_rgb.convert("RGB"), dtype=np.float32)

    # Suppress weak activation so the radiograph remains visible.
    alpha = (
        np.clip((resized - 0.08) / 0.72, 0.0, 1.0)
        * OVERLAY_ALPHA
    )[..., np.newaxis]

    blended = base * (1.0 - alpha) + colors.astype(np.float32) * alpha
    return Image.fromarray(
        np.uint8(np.clip(blended, 0, 255)), mode="RGB"
    )


def generate_heatmap_overlay(original_rgb, heatmap):
    """Return the Grad-CAM overlay without contour markings."""
    overlay = _blend_heatmap(original_rgb, heatmap)
    return _encode_png(overlay)


def generate_localization_image(original_rgb, heatmap):
    """Return the Grad-CAM overlay with dotted high-attention contours.

    The dotted contours show model attention only; they are not verified
    pneumonia boundaries or anatomical lesion segmentation.
    """
    overlay = _blend_heatmap(original_rgb, heatmap)
    outlined = _draw_dotted_contour(overlay, heatmap)
    return _encode_png(outlined)


# ---------------------------------------------------------------------
# MAIN FUNCTION — PRESERVES THE EXISTING DJANGO RESPONSE KEYS
# ---------------------------------------------------------------------
def predict_xray(xray_image):
    """Classify one X-ray and return probabilities plus two PNG byte images."""
    image_tensor, original_rgb = preprocess_xray(xray_image)
    probabilities, heatmap = calculate_gradcam(image_tensor)

    if (
        probabilities.shape != (len(CLASS_NAMES),)
        or not np.all(np.isfinite(probabilities))
        or np.any(probabilities < 0)
    ):
        raise ValueError("The model returned invalid class probabilities.")

    probability_sum = float(np.sum(probabilities))
    if not np.isclose(probability_sum, 1.0, atol=1e-3):
        raise ValueError(
            f"Expected softmax probabilities summing to 1; got {probability_sum:.5f}."
        )

    predicted_index = int(np.argmax(probabilities))
    percentages = probabilities * 100.0

    return {
        "predicted_class": CLASS_NAMES[predicted_index],
        "confidence": round(float(percentages[predicted_index]), 2),
        "normal_probability": round(float(percentages[0]), 2),
        "bacterial_probability": round(float(percentages[1]), 2),
        "viral_probability": round(float(percentages[2]), 2),
        # Heatmap overlay without contour markings.
        "heatmap_png": generate_heatmap_overlay(original_rgb, heatmap),
        # Heatmap overlay with dotted high-attention contours.
        "localization_png": generate_localization_image(original_rgb, heatmap),
        "heatmap_error": None,
    }

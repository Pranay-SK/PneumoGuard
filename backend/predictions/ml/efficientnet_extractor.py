
from pathlib import Path

import numpy as np
import tensorflow as tf
from PIL import Image, UnidentifiedImageError


IMG_SIZE = (224, 224)

# EfficientNet-B0 backbone without the classification head.
# weights="imagenet" loads pretrained ImageNet weights.
_base_model = tf.keras.applications.EfficientNetB0(
    include_top=False,
    weights="imagenet",
    input_shape=(224, 224, 3),
    pooling="avg",
)

_base_model.trainable = False

# Output: 1280 features per image.
_model = tf.keras.Model(
    inputs=_base_model.input,
    outputs=_base_model.output,
    name="efficientnet_b0_feature_extractor",
)


def extract_xray_embedding(image_path):
    """
    Extract a 1280-dimensional EfficientNet-B0 embedding.

    Input preprocessing follows the architecture in the notebook:
    RGB, resize to 224x224, float32 pixels on the 0-255 scale.
    The Keras EfficientNet model includes its own input rescaling.
    """

    path = Path(image_path)

    try:
        with Image.open(path) as source:
            image = source.convert("RGB")
            image = image.resize(
                IMG_SIZE,
                Image.Resampling.BILINEAR,
            )
            array = np.asarray(image, dtype=np.float32)

    except (FileNotFoundError, UnidentifiedImageError, OSError) as exc:
        raise ValueError(
            f"Could not read X-ray image: {exc}"
        ) from exc

    batch = np.expand_dims(array, axis=0)

    embedding = _model.predict(batch, verbose=0)[0]

    if embedding.shape != (1280,):
        raise ValueError(
            f"Unexpected embedding shape: {embedding.shape}"
        )

    if not np.all(np.isfinite(embedding)):
        raise ValueError("EfficientNet returned invalid features.")

    return embedding

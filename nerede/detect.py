"""A small COCO object detector from torchvision (BSD-3, no AGPL), used to cut a photo into regions that are then
embedded one by one. Faster R-CNN with a MobileNetV3 backbone: ~19M params, about 0.2 s per photo on a laptop CPU.
The weights (75 MB) download to ~/.cache/torch on first use."""

from __future__ import annotations

import threading

NAME = "fasterrcnn_mobilenet_v3_large_fpn"

# COCO labels in Turkish, for the stage. Anything missing falls back to the English label.
TR = {
    "person": "insan", "bicycle": "bisiklet", "car": "araba", "motorcycle": "motosiklet", "airplane": "uçak",
    "bus": "otobüs", "train": "tren / tramvay", "truck": "kamyon", "boat": "tekne / vapur",
    "traffic light": "trafik ışığı", "fire hydrant": "yangın musluğu", "stop sign": "dur işareti",
    "parking meter": "parkmetre", "bench": "bank", "bird": "kuş / martı", "cat": "kedi", "dog": "köpek",
    "horse": "at", "sheep": "koyun", "cow": "inek", "elephant": "fil", "bear": "ayı", "zebra": "zebra",
    "giraffe": "zürafa", "backpack": "sırt çantası", "umbrella": "şemsiye", "handbag": "el çantası",
    "tie": "kravat", "suitcase": "bavul", "frisbee": "frizbi", "skis": "kayak", "snowboard": "snowboard",
    "sports ball": "top", "kite": "uçurtma", "baseball bat": "beyzbol sopası", "baseball glove": "beyzbol eldiveni",
    "skateboard": "kaykay", "surfboard": "sörf tahtası", "tennis racket": "tenis raketi", "bottle": "şişe",
    "wine glass": "kadeh", "cup": "fincan / bardak", "fork": "çatal", "knife": "bıçak", "spoon": "kaşık",
    "bowl": "kase", "banana": "muz", "apple": "elma", "sandwich": "sandviç", "orange": "portakal",
    "broccoli": "brokoli", "carrot": "havuç", "hot dog": "sosisli", "pizza": "pizza", "donut": "halka tatlı",
    "cake": "pasta", "chair": "sandalye", "couch": "kanepe", "potted plant": "saksı bitkisi", "bed": "yatak",
    "dining table": "masa", "toilet": "tuvalet", "tv": "televizyon", "laptop": "dizüstü bilgisayar",
    "mouse": "fare", "remote": "kumanda", "keyboard": "klavye", "cell phone": "cep telefonu",
    "microwave": "mikrodalga", "oven": "fırın", "toaster": "ekmek kızartma makinesi", "sink": "lavabo",
    "refrigerator": "buzdolabı", "book": "kitap", "clock": "saat", "vase": "vazo", "scissors": "makas",
    "teddy bear": "oyuncak ayı", "hair drier": "saç kurutma makinesi", "toothbrush": "diş fırçası",
}  # fmt: skip


class Detector:
    def __init__(self, device: str = "cpu"):
        import torch
        from torchvision.models.detection import (
            FasterRCNN_MobileNet_V3_Large_FPN_Weights,
            fasterrcnn_mobilenet_v3_large_fpn,
        )

        weights = FasterRCNN_MobileNet_V3_Large_FPN_Weights.DEFAULT
        self.labels = weights.meta["categories"]
        self.model = fasterrcnn_mobilenet_v3_large_fpn(weights=weights, box_score_thresh=0.2).eval().to(device)
        self.transform = weights.transforms()
        self.device, self.name, self._torch = device, NAME, torch
        self._lock = threading.Lock()

    def __call__(self, image, min_conf: float = 0.5, max_boxes: int = 6) -> list[dict]:
        """Boxes for a PIL image, best first: {label, label_tr, confidence, box: [x1, y1, x2, y2] in 0..1}."""
        w, h = image.size
        with self._lock, self._torch.inference_mode():
            out = self.model([self.transform(image).to(self.device)])[0]
        found = []
        for box, label, score in zip(
            out["boxes"].tolist(), out["labels"].tolist(), out["scores"].tolist(), strict=True
        ):
            if score < min_conf or len(found) == max_boxes:
                break  # torchvision returns detections sorted by score
            x1, y1, x2, y2 = box
            name = self.labels[label]
            found.append(
                {
                    "label": name,
                    "label_tr": TR.get(name, name),
                    "confidence": round(score, 3),
                    "box": [round(x1 / w, 4), round(y1 / h, 4), round(x2 / w, 4), round(y2 / h, 4)],
                }
            )
        return found


def crop(image, box: list[float], pad: float = 0.1, min_side: int = 64):
    """Cut a normalized box out of a PIL image with a little context around it."""
    w, h = image.size
    x1, y1, x2, y2 = box
    px, py = (x2 - x1) * pad, (y2 - y1) * pad
    left, top = max(0, (x1 - px) * w), max(0, (y1 - py) * h)
    right, bottom = min(w, (x2 + px) * w), min(h, (y2 + py) * h)
    if right - left < min_side:
        cx = (left + right) / 2
        left, right = max(0, cx - min_side / 2), min(w, cx + min_side / 2)
    if bottom - top < min_side:
        cy = (top + bottom) / 2
        top, bottom = max(0, cy - min_side / 2), min(h, cy + min_side / 2)
    return image.crop((int(left), int(top), int(right), int(bottom)))

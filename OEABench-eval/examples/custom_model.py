"""Example adapter. Replace generate() with your own model inference."""


class Backend:
    def __init__(self, model, timeout=120):
        self.model = model
        # Load your model here.

    def generate(self, video, prompt):
        # video is a pathlib.Path to an MP4 with audio; prompt contains the question and options.
        # Return the model's unmodified text response.
        raise NotImplementedError('Connect your audio-video-text model here.')

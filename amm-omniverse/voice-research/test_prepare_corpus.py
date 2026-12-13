import hashlib
import tempfile
import unittest
import wave
from pathlib import Path
from prepare_corpus import prepare

class CorpusTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.audio = self.root / "audio"
        self.audio.mkdir()
        self.manifest = {"track":"hebrew-english-bilingual","speaker_id":"speaker-1","language":"he",
            "consent":{"speaker_id":"speaker-1","status":"active","adult_reviewed":True,"training_allowed":True,
                       "synthetic_speech_allowed":True,"agreement_ref":"agreement-1","reviewed_by_operator":True,
                       "expires_at":"2099-01-01T00:00:00Z","commercial_allowed":False},"clips":[]}
        for i, (split, text) in enumerate([("train","שלום לכולם"),("holdout","Welcome to the studio.")]):
            path = self.audio / f"clip{i}.wav"
            with wave.open(str(path),"wb") as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(22050)
                w.writeframes((b"\x01\x00" if i else b"\x02\x00")*22050)
            self.manifest["clips"].append({"file":path.name,"session_id":f"session-{i}","split":split,
                "text":text,"speaker_id":"speaker-1","transcript_reviewed":True,
                "sha256":hashlib.sha256(path.read_bytes()).hexdigest()})
    def tearDown(self):
        self.tmp.cleanup()
    def test_prepare_unicode_and_holdout(self):
        out = self.root/"out"
        result = prepare(self.manifest,self.audio,out)
        self.assertEqual(result["counts"],{"train":1,"holdout":1})
        self.assertFalse(result["training_executed"])
        self.assertFalse(result["release_authorized"])
        self.assertIn("שלום לכולם",(out/"train.csv").read_text())
    def test_revoked_consent(self):
        self.manifest["consent"]["status"]="revoked"
        with self.assertRaises(ValueError): prepare(self.manifest,self.audio,self.root/"out")
    def test_session_leak(self):
        self.manifest["clips"][1]["session_id"]="session-0"
        with self.assertRaises(ValueError): prepare(self.manifest,self.audio,self.root/"out")
    def test_bad_hash(self):
        self.manifest["clips"][0]["sha256"]="0"*64
        with self.assertRaises(ValueError): prepare(self.manifest,self.audio,self.root/"out")
    def test_path_escape(self):
        self.manifest["clips"][0]["file"]="../clip.wav"
        with self.assertRaises(ValueError): prepare(self.manifest,self.audio,self.root/"out")
    def test_wrong_speaker(self):
        self.manifest["clips"][0]["speaker_id"]="speaker-2"
        with self.assertRaises(ValueError): prepare(self.manifest,self.audio,self.root/"out")
    def test_expired_consent(self):
        self.manifest["consent"]["expires_at"]="2000-01-01T00:00:00Z"
        with self.assertRaises(ValueError): prepare(self.manifest,self.audio,self.root/"out")

if __name__ == "__main__": unittest.main()

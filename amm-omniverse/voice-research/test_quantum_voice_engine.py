import tempfile
import unittest
import wave
import struct
from pathlib import Path
from quantum_voice_engine import digest, inspect_audio, transcript_metrics, private_preview

class EngineTests(unittest.TestCase):
    def setUp(self):
        self.t=tempfile.TemporaryDirectory()
        self.root=Path(self.t.name)
        self.model=self.root/"voice.onnx"; self.model.write_bytes(b"fixture")
        config=self.root/"voice.onnx.json"; config.write_text("{}")
        self.out=self.root/"result.wav"
        self.record={"engine":"piper","scope":"private-research","status":"active",
        "license_reviewed":True,"speaker_consent_reviewed":True,"operator_reviewed":True,
        "review_ref":"fixture","expires_at":"2099-01-01T00:00:00Z",
        "model_sha256":digest(self.model),"config_sha256":digest(config)}
        self.calls=0
    def tearDown(self): self.t.cleanup()
    def fake(self,model,script,wav):
        self.calls+=1
        self.assertEqual(script.read_text(encoding="utf-8"),"שלום")
        with wave.open(str(wav),"wb") as w:
            w.setnchannels(1);w.setsampwidth(2);w.setframerate(22050)
            w.writeframes(struct.pack("<hh",2000,-2000)*11025)
    def test_private_preview(self):
        result=private_preview(self.record,self.model,"שלום",self.out,self.fake)
        self.assertEqual(result["audio"]["seconds"],1)
        self.assertFalse(result["commercial_release_authorized"])
        self.assertEqual(self.calls,1)
        self.assertTrue(self.out.exists())
    def test_block_revoked_and_hash(self):
        for x in [{"status":"revoked"},{"model_sha256":"0"*64},{"speaker_consent_reviewed":False}]:
            with self.assertRaises(ValueError):
                private_preview({**self.record,**x},self.model,"שלום",self.out,self.fake)
        self.assertEqual(self.calls,0)
    def test_no_overwrite(self):
        self.out.write_bytes(b"existing")
        with self.assertRaises(ValueError): private_preview(self.record,self.model,"שלום",self.out,self.fake)
        self.assertEqual(self.out.read_bytes(),b"existing")
    def test_silence_and_clipping(self):
        for value,flag in [(0,"near-silent"),(32767,"clipping")]:
            with wave.open(str(self.out),"wb") as w:
                w.setnchannels(1);w.setsampwidth(2);w.setframerate(22050)
                w.writeframes(struct.pack("<h",value)*22050)
            self.assertIn(flag,inspect_audio(self.out)["quality_flags"])
    def test_preserve_community_language(self):
        self.assertEqual(transcript_metrics("We been ready","We been ready")["word_error_rate"],0)
        self.assertEqual(transcript_metrics("We been ready","We are ready")["word_error_rate"],1/3)
        self.assertGreater(transcript_metrics("שָׁלוֹם","שלום")["character_error_rate"],0)
        self.assertFalse(transcript_metrics("שלום","שלום")["cultural_quality_verified"])
if __name__=="__main__": unittest.main()

import hashlib
import pathlib
import tempfile
import unittest
from quantum_world_gate import validate, REQUIRED, CHECKS, SECURITY

class EvidenceGateTests(unittest.TestCase):
    def test_complete_and_tampered(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=pathlib.Path(tmp)
            p=root/"sample.txt"
            p.write_text("synthetic test fixture only")
            e={"path":p.name,"sha256":hashlib.sha256(p.read_bytes()).hexdigest(),"passed":True}
            sha="a"*40
            data={"revision":sha,"assets":[{"id":k,"kind":k,"artifact":e,"screenshot":e,"checks":{c:e for c in CHECKS}} for k in REQUIRED],"security":{c:dict(e) for c in SECURITY}}
            data["security"]["button_regression"]["unique_controls"]=1000
            self.assertEqual(validate(data,root,sha),[])
            self.assertTrue(validate(data,root,"b"*40))
            data["security"]["button_regression"]["unique_controls"]=999
            self.assertIn("fewer than 1000 unique controls",validate(data,root,sha))
            p.write_text("tampered")
            self.assertTrue(validate(data,root,sha))
    def test_missing(self):
        with tempfile.TemporaryDirectory() as tmp:
            self.assertTrue(validate({},pathlib.Path(tmp),"a"*40))
if __name__=="__main__":
    unittest.main()

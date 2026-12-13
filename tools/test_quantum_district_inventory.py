import unittest
from copy import deepcopy
from quantum_district_inventory import inspect

class DistrictSmoke(unittest.TestCase):
    def setUp(self):
        self.d={"roads":[{"x":0,"z":0,"width":4,"depth":100}],"buildings":[{"id":"a","x":10,"z":10,"width":4,"depth":4,"height":8},{"id":"b","x":20,"z":10,"width":4,"depth":4,"height":8}],"spawn":{"x":0,"y":1.7,"z":0}}
    def test_valid(self):
        r=inspect(self.d)
        self.assertTrue(r["geometryValid"])
        self.assertFalse(r["runtimeVerified"])
        self.assertFalse(r["publishApproved"])
    def test_invalid_cases(self):
        for case in ("duplicate","height","collision","road","spawn","empty","road_width"):
            with self.subTest(case=case):
                d=deepcopy(self.d)
                if case=="duplicate": d["buildings"][1]["id"]="a"
                elif case=="height": d["buildings"][0]["height"]=-1
                elif case=="collision": d["buildings"][1]["x"]=10
                elif case=="road": d["buildings"][0]["x"]=0
                elif case=="spawn": del d["spawn"]
                elif case=="empty": d["buildings"]=[]
                elif case=="road_width": d["roads"][0]["width"]=0
                self.assertFalse(inspect(d)["geometryValid"])
if __name__=="__main__":
    unittest.main()

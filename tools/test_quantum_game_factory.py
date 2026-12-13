import unittest
from quantum_game_factory import compile_game, GENRES
from quantum_district_inventory import inspect
class GameFactoryTests(unittest.TestCase):
    def test_all_genres(self):
        for genre in GENRES:
            with self.subTest(genre=genre):
                d=compile_game(genre,42)
                self.assertEqual(d,compile_game(genre,42))
                self.assertTrue(inspect(d)["geometryValid"])
                self.assertEqual(len(d["buildings"]),16)
                self.assertEqual(len(d["characters"]),16)
                self.assertEqual(len(d["missions"]),16)
                self.assertFalse(d["publishApproved"])
                self.assertFalse(d["runtimeVerified"])
    def test_maximum(self):
        d=compile_game("open_world",42,16)
        self.assertEqual(len(d["buildings"]),256)
        self.assertTrue(inspect(d)["geometryValid"])
    def test_invalid(self):
        for args in [("unknown",1,4),("sports",1,17),("sports",1,0),("sports",True,4)]:
            with self.assertRaises(ValueError): compile_game(*args)
    def test_seed(self):
        self.assertNotEqual(compile_game("sports",1)["blueprintSha256"],compile_game("sports",2)["blueprintSha256"])
if __name__=="__main__":
    unittest.main()

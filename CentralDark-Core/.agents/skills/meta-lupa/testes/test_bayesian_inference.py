"""R8/R9/R14 regression: stable Bayes, explicit Naive Bayes assumption and joint LRs."""
import json
import math
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from scripts import meta_lupa as m


def cluster(name, refs, deps, lr=None):
    value = dict(cluster_id=name, evidence_refs=refs, dependency_keys=deps)
    if lr is not None:
        value.update(lr=lr, lr_basis="synthetic labelled fixture")
    return value


class BayesRegression(unittest.TestCase):
    def test_single_joint_lr(self):
        for prior, lrs, expected in [(.5,[3],.75),(.5,[.5],1/3),
                                     (.3,[],.3),(.5,[1],.5),(.5,[0],0.)]:
            with self.subTest(prior=prior,lrs=lrs):
                self.assertAlmostEqual(m.posterior(prior,lrs),expected)

    def test_naive_bayes_requires_explicit_unverified_assumption(self):
        with self.assertRaises(ValueError):
            m.posterior(.5,[3,3])
        with self.assertRaises(ValueError):
            m.naive_bayes_posterior(.5,[3,3])
        with self.assertRaises(ValueError):
            m.naive_bayes_posterior(.5,[3,3],conditional_independence_assumption="UNKNOWN")
        self.assertAlmostEqual(m.naive_bayes_posterior(
            .5,[3,3],conditional_independence_assumption="synthetic conditional-independence scenario"
        ),.9)

    def test_invalid_domain(self):
        for prior in [0,1,-.1,1.1,math.nan,math.inf,-math.inf]:
            with self.subTest(prior=prior),self.assertRaises(ValueError):
                m.posterior(prior,[3])
        for lr in [-.5,math.nan,math.inf,-math.inf,True]:
            with self.subTest(lr=lr),self.assertRaises(ValueError):
                m.posterior(.5,[lr])
        for p in [-.1,1.1,math.nan,math.inf,-math.inf]:
            with self.subTest(entropy=p),self.assertRaises(ValueError):
                m.entropia(p)

    def test_extremes_and_permutation(self):
        from itertools import permutations
        for lrs in set(permutations([1e300,1e300,1e-300,1e-300])):
            with self.subTest(lrs=lrs):
                self.assertAlmostEqual(m.naive_bayes_posterior(
                    .5,lrs,conditional_independence_assumption="synthetic permutation fixture"
                ),.5)
        self.assertEqual(m.entropia(0),0)
        self.assertEqual(m.entropia(1),0)

    def test_clusters_use_single_joint_lr_not_product(self):
        one=cluster("a",["r1"],["k1"],lr=3)
        a=cluster("a",["r1"],["k1"])
        b=cluster("b",["r2"],["k2"])
        self.assertAlmostEqual(m.posterior_by_clusters(.5,[one]),.75)
        with self.assertRaises(ValueError):
            m.posterior_by_clusters(.5,[a,b])
        with self.assertRaises(ValueError):
            m.posterior_by_clusters(.5,[cluster("a",["r1"],["k1"],lr=3),
                                           cluster("b",["r2"],["k2"],lr=3)],
                                    joint_lr=9,joint_lr_basis="fixture")
        self.assertAlmostEqual(m.posterior_by_clusters(
            .5,[a,b],joint_lr=9,joint_lr_basis="synthetic joint labelled evidence"
        ),.9)
        for bad in [
            [a,cluster("b",["r1"],["k2"])],
            [a,cluster("b",["r2"],["k1"])],
            [a,cluster("b",["unknown"],["k2"])],
            [a,cluster("b",["r2"],["unknown"])],
        ]:
            with self.subTest(bad=bad),self.assertRaises(ValueError):
                m.posterior_by_clusters(.5,bad,joint_lr=9,joint_lr_basis="fixture")
        with self.assertRaises(ValueError):
            m.posterior_by_clusters(.5,[a],joint_lr=9,joint_lr_basis="fixture")
        with self.assertRaises(ValueError):
            m.posterior_by_clusters(.5,[])

    def test_evaluator_bayesian_evidence(self):
        a=cluster("a",["r1"],["k1"],lr=3)
        b=cluster("b",["r2"],["k2"])
        e={"prior":.5,"clusters":[a]}
        r=m.evaluate({"bayesian_evidence":e})
        self.assertEqual(r["verdict"],"CONDICIONAR")
        self.assertEqual(r["bayesian"]["status"],"CONDITIONAL_ONLY")
        self.assertAlmostEqual(r["bayesian"]["posterior"],.75)
        self.assertFalse(r["bayesian"]["decision_authority"])
        for bad in [None,{},dict(e,prior=float("nan")),dict(e,clusters=[a,b],
                conditional_independence_verified=True,independence_basis="claimed")]:
            r=m.evaluate({"bayesian_evidence":bad})
            self.assertNotEqual(r["verdict"],"APROVAR")
            self.assertIsNone(r["bayesian"]["posterior"])
        r=m.evaluate({"risk":"R3","bayesian_evidence":e})
        self.assertEqual(r["verdict"],"BLOQUEAR")
        self.assertNotIn("bayesian",m.evaluate({}))

    def test_cli(self):
        cli=Path(m.__file__)
        def call(*args):
            return subprocess.run([sys.executable,"-B",str(cli),*args],
                                  capture_output=True,text=True,timeout=10, check=False)
        for args in [("--prior","nan","--lr","3"),("--prior",".5","--lr","-.5"),
                     ("--prior",".5","--lr","nan"),("--entropia","1.1"),
                     ("--prior",".5","--lr","3","3")]:
            with self.subTest(args=args):
                self.assertNotEqual(call(*args).returncode,0)
        assumed=call("--prior",".5","--lr","3","3",
                     "--naive-bayes-assumption","synthetic scenario only")
        self.assertEqual(assumed.returncode,0,assumed.stderr)
        self.assertIn("NAIVE_BAYES_ASSUMED_NOT_VERIFIED",assumed.stdout)
        self.assertIn("posterior=0.9000",assumed.stdout)
        with tempfile.TemporaryDirectory() as td:
            p=Path(td)/"single.json"
            p.write_text(json.dumps({"clusters":[cluster("a",["r1"],["k1"],lr=3)]}),encoding="utf-8")
            result=call("--prior",".5","--cluster-evidence",str(p))
            self.assertEqual(result.returncode,0,result.stderr)
            self.assertIn("posterior=0.7500",result.stdout)
            p.write_text(json.dumps({"clusters":[cluster("a",["r1"],["k1"]),
                                                  cluster("b",["r2"],["k2"])]}),encoding="utf-8")
            self.assertNotEqual(call("--prior",".5","--cluster-evidence",str(p)).returncode,0)
            p.write_text(json.dumps({"clusters":[cluster("a",["r1"],["k1"]),
                                                  cluster("b",["r2"],["k2"])],
                                     "joint_lr":9,"joint_lr_basis":"synthetic joint fixture"}),encoding="utf-8")
            joint=call("--prior",".5","--cluster-evidence",str(p))
            self.assertEqual(joint.returncode,0,joint.stderr)
            self.assertIn("posterior=0.9000",joint.stdout)
            self.assertNotEqual(call("--prior",".5","--lr","3","--cluster-evidence",str(p)).returncode,0)


if __name__=="__main__":
    unittest.main()
